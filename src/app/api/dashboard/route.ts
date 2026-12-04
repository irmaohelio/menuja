import { getCurrentStore } from '@/lib/auth'
export const dynamic = 'force-dynamic'
import { prisma } from '@/lib/prisma'
import { success, unauthorized } from '@/lib/api'

export async function GET() {
  const store = await getCurrentStore()
  if (!store) return unauthorized()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)

  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)

  const [todayOrders, weekOrders, monthOrders, totalProducts, totalCategories] = await Promise.all([
    prisma.order.findMany({
      where: { storeId: store.id, createdAt: { gte: today }, status: { not: 'cancelled' } },
      select: { total: true },
    }),
    prisma.order.findMany({
      where: { storeId: store.id, createdAt: { gte: weekAgo }, status: { not: 'cancelled' } },
      select: { total: true },
    }),
    prisma.order.findMany({
      where: { storeId: store.id, createdAt: { gte: monthStart }, status: { not: 'cancelled' } },
      select: { total: true },
    }),
    prisma.product.count({ where: { storeId: store.id, isActive: true } }),
    prisma.category.count({ where: { storeId: store.id, isActive: true } }),
  ])

  const sum = (arr: { total: number }[]) => arr.reduce((s, o) => s + o.total, 0)

  const pendingOrders = await prisma.order.count({
    where: { storeId: store.id, status: { in: ['received', 'confirmed', 'preparing'] } },
  })

  // Receita mensal (últimos 6 meses) — receita, custo de compra e lucro
  const sixMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 5, 1)

  const monthlyOrders = await prisma.order.findMany({
    where: { storeId: store.id, createdAt: { gte: sixMonthsAgo }, status: { not: 'cancelled' } },
    select: {
      total: true,
      createdAt: true,
      items: { select: { quantity: true, product: { select: { costPrice: true } } } },
    },
    orderBy: { createdAt: 'asc' },
  })

  const monthLabels = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
  const monthlyMap = new Map<string, { label: string; orders: number; revenue: number; cost: number }>()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
    monthlyMap.set(`${d.getFullYear()}-${d.getMonth()}`, {
      label: `${monthLabels[d.getMonth()]}/${String(d.getFullYear()).slice(2)}`,
      orders: 0, revenue: 0, cost: 0,
    })
  }
  for (const o of monthlyOrders) {
    const m = monthlyMap.get(`${o.createdAt.getFullYear()}-${o.createdAt.getMonth()}`)
    if (!m) continue
    m.orders += 1
    m.revenue += o.total
    for (const item of o.items) {
      if (item.product?.costPrice) m.cost += item.quantity * item.product.costPrice
    }
  }
  const monthly = Array.from(monthlyMap.values()).map(m => ({ ...m, profit: m.revenue - m.cost }))

  return success({
    todayRevenue: sum(todayOrders),
    weekRevenue: sum(weekOrders),
    monthRevenue: sum(monthOrders),
    todayOrders: todayOrders.length,
    weekOrders: weekOrders.length,
    monthOrders: monthOrders.length,
    totalProducts,
    totalCategories,
    pendingOrders,
    monthly,
    isOpen: store.isOpen,
  })
}
