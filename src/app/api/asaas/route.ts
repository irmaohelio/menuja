import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentStore } from "@/lib/auth"

const ASAAS_API_URL = "https://api.asaas.com/v3"

function getApiKey() {
  return process.env.ASAAS_API_KEY || ""
}

const digits = (v?: string | null) => (v || "").replace(/\D/g, "")
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

const PLANS: Record<string, { name: string; value: number; cycle: string }> = {
  monthly: { name: "Plano Mensal", value: 34.9, cycle: "MONTHLY" },
  semiannual: { name: "Plano Semestral", value: 199.9, cycle: "SEMIANNUALLY" },
  annual: { name: "Plano Anual", value: 374.9, cycle: "YEARLY" },
}

type PaymentMethod = "pix" | "boleto"
const toBillingType = (m: PaymentMethod) => (m === "pix" ? "PIX" : "BOLETO")

async function asaas(path: string, init?: RequestInit) {
  return fetch(`${ASAAS_API_URL}${path}`, {
    ...init,
    headers: { access_token: getApiKey(), "Content-Type": "application/json", ...(init?.headers || {}) },
  })
}

// Create or get Asaas customer
async function getOrCreateCustomer(store: any) {
  if (store.asaasCustomerId) {
    try {
      const res = await asaas(`/customers/${store.asaasCustomerId}`)
      if (res.ok) {
        const c = await res.json()
        // Cliente removido na Asaas (GET ainda retorna 200 com deleted:true) → recria
        if (!c.deleted) return store.asaasCustomerId
      }
    } catch {}
  }

  const cpfCnpj = digits(store.cpfCnpj)
  const phone = digits(store.phone)

  const res = await asaas(`/customers`, {
    method: "POST",
    body: JSON.stringify({
      name: store.name?.trim() || store.slug,
      email: store.email || `${store.slug}@menuja.com.br`,
      ...(phone ? { phone } : {}),
      ...(cpfCnpj ? { cpfCnpj } : {}),
      externalReference: store.id,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Failed to create Asaas customer: ${err}`)
  }

  const customer = await res.json()
  await prisma.store.update({ where: { id: store.id }, data: { asaasCustomerId: customer.id } })
  return customer.id
}

async function buildPaymentInfo(payment: any, method: PaymentMethod) {
  if (method === "pix") {
    const pixRes = await asaas(`/payments/${payment.id}/pixQrCode`)
    const pix = pixRes.ok ? await pixRes.json() : {}
    return { ...pix, paymentId: payment.id }
  }
  return {
    bankSlipUrl: payment.bankSlipUrl,
    invoiceUrl: payment.invoiceUrl,
    dueDate: payment.dueDate,
    paymentId: payment.id,
  }
}

// Cancela uma assinatura e suas cobranças em aberto (evita boleto duplicado)
async function cancelSubscription(subscriptionId: string) {
  try {
    const res = await asaas(`/subscriptions/${subscriptionId}/payments`)
    if (res.ok) {
      const data = await res.json()
      for (const p of data.data || []) {
        if (["PENDING", "OVERDUE", "AWAITING_RISK_ANALYSIS"].includes(p.status)) {
          await asaas(`/payments/${p.id}`, { method: "DELETE" })
        }
      }
    }
  } catch {}
  try { await asaas(`/subscriptions/${subscriptionId}`, { method: "DELETE" }) } catch {}
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { storeId, planId, paymentMethod } = body as { storeId: string; planId: string; paymentMethod: PaymentMethod }

    if (!storeId || !planId || !paymentMethod) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Só o próprio lojista pode gerar cobrança para a sua loja
    const current = await getCurrentStore()
    if (!current || current.id !== storeId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const plan = PLANS[planId]
    if (!plan) return NextResponse.json({ error: "Invalid plan" }, { status: 400 })

    if (!getApiKey()) {
      return NextResponse.json({ error: "Pagamento indisponível no momento (chave Asaas não configurada)." }, { status: 500 })
    }

    const store = await prisma.store.findUnique({ where: { id: storeId } })
    if (!store) return NextResponse.json({ error: "Store not found" }, { status: 404 })

    const billingType = toBillingType(paymentMethod)

    // Bloqueia apenas se o plano ainda está dentro da validade.
    // Plano vencido (planExpiresAt no passado) permite renovar.
    const planValid =
      store.planStatus === "active" &&
      (!store.planExpiresAt || new Date(store.planExpiresAt) > new Date())
    if (planValid) {
      return NextResponse.json({ error: "Você já possui uma assinatura ativa." }, { status: 409 })
    }

    // Compat: cancela assinatura recorrente antiga (fluxo legado) — nada de cobrança automática
    if (store.asaasSubscriptionId) {
      await cancelSubscription(store.asaasSubscriptionId)
      await prisma.store.update({ where: { id: storeId }, data: { asaasSubscriptionId: null } })
    }

    // Get or create Asaas customer
    const customerId = await getOrCreateCustomer(store)

    // Reaproveita cobrança AVULSA em aberto do mesmo plano + mesma forma (evita duplicar)
    let openList: any[] = []
    const listRes = await asaas(`/payments?customer=${customerId}&limit=50`)
    if (listRes.ok) {
      const list = await listRes.json()
      openList = list.data || []
      const open = openList
        .filter((p: any) =>
          ["PENDING", "OVERDUE", "AWAITING_RISK_ANALYSIS"].includes(p.status) &&
          p.externalReference === `${storeId}_${planId}` &&
          p.billingType === billingType
        )
        .sort((a: any, b: any) => (a.dueDate || "").localeCompare(b.dueDate || ""))[0]
      if (open) {
        await prisma.store.update({ where: { id: storeId }, data: { plan: planId, planStatus: "pending" } })
        const paymentInfo = await buildPaymentInfo(open, paymentMethod)
        return NextResponse.json({
          success: true,
          reused: true,
          payment: { method: paymentMethod, ...paymentInfo },
        })
      }
    }

    // Limpa cobranças em aberto do mesmo plano com OUTRA forma (evita duplicidade)
    for (const p of openList) {
      if (["PENDING", "OVERDUE", "AWAITING_RISK_ANALYSIS"].includes(p.status) && p.externalReference === `${storeId}_${planId}`) {
        await asaas(`/payments/${p.id}`, { method: "DELETE" })
      }
    }

    // Cobrança AVULSA (sem assinatura) — gerada só quando o cliente escolhe o plano
    const dueDays = paymentMethod === "boleto" ? 3 : 1
    const dueDate = new Date(Date.now() + dueDays * 864e5).toISOString().slice(0, 10)

    const res = await asaas(`/payments`, {
      method: "POST",
      body: JSON.stringify({
        customer: customerId,
        billingType,
        value: plan.value,
        dueDate,
        description: `MenuJá - ${plan.name}`,
        externalReference: `${storeId}_${planId}`,
      }),
    })

    if (!res.ok) {
      const err = await res.text()
      console.error("Asaas payment error:", err)
      return NextResponse.json({ error: `Failed to create payment: ${err.slice(0, 200)}` }, { status: 500 })
    }

    const payment = await res.json()
    const paymentInfo = await buildPaymentInfo(payment, paymentMethod)

    await prisma.store.update({
      where: { id: storeId },
      data: { plan: planId, planStatus: "pending", asaasSubscriptionId: null },
    })

    return NextResponse.json({
      success: true,
      payment: { method: paymentMethod, ...paymentInfo },
    })
  } catch (error: any) {
    console.error("Asaas error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
