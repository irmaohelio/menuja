"use client"
import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useNotifications } from "@/lib/use-notifications"
import { isWithinBusinessHours } from "@/lib/business-hours"

// Shared AudioContext, unlocked on the first user interaction (browser autoplay policy)
let audioCtx: AudioContext | null = null
let soundTimer: any = null

function getAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null
  const w = window as any
  const Ctx = w.AudioContext || w.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) audioCtx = new Ctx()
  return audioCtx
}

// One 3-note chime
function playChimeOnce() {
  try {
    const ctx = getAudioCtx()
    if (!ctx) return
    const play = () => {
      const now = ctx.currentTime
      const notes = [880, 1175, 1568]
      notes.forEach((freq, i) => {
        const t = now + i * 0.16
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = "sine"
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.exponentialRampToValueAtTime(0.6, t + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(t)
        osc.stop(t + 0.16)
      })
    }
    if (ctx.state === "suspended") ctx.resume().then(play).catch(() => {})
    else play()
  } catch {}
}

// Loop the chime for ~5 seconds (or until stopOrderSound is called)
function startOrderSoundLoop() {
  stopOrderSound()
  let count = 0
  const tick = () => {
    if (count >= 4) { stopOrderSound(); return }
    playChimeOnce()
    count++
    soundTimer = setTimeout(tick, 1200)
  }
  tick()
}

function stopOrderSound() {
  if (soundTimer) { clearTimeout(soundTimer); soundTimer = null }
}

const menuItems = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/pedidos", label: "Pedidos", icon: "🔔" },
  { href: "/admin/produtos", label: "Produtos", icon: "📦" },
  { href: "/admin/categorias", label: "Categorias", icon: "📁" },
  { href: "/admin/cupons", label: "Cupons", icon: "🎟️" },
  { href: "/admin/configuracoes", label: "Config.", icon: "⚙️" },
  { href: "/admin/planos", label: "Planos", icon: "💎" },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const [store, setStore] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(false)
  const [showNotif, setShowNotif] = useState(false)
  const [copied, setCopied] = useState(false)

  const [trial, setTrial] = useState<any>(null)
  const { unread, notifications, markAllRead, refresh: refreshNotifications } = useNotifications()

  // Prominent on-screen alert for new orders
  const [orderAlert, setOrderAlert] = useState<any>(null)
  const seenNotifIds = useRef<Set<string>>(new Set())

  useEffect(() => {
    const unreadOrders = notifications.filter((n: any) => n.type === "new_order" && !n.isRead)
    const fresh = unreadOrders.find((n: any) => !seenNotifIds.current.has(n.id))
    unreadOrders.forEach((n: any) => seenNotifIds.current.add(n.id))
    if (fresh) {
      setOrderAlert(fresh)
      startOrderSoundLoop()
    } else if (unreadOrders.length === 0) {
      setOrderAlert(null)
      stopOrderSound()
    }
  }, [notifications])

  // Unlock audio on user interaction (continuous, not just once)
  useEffect(() => {
    const unlock = () => {
      const ctx = getAudioCtx()
      if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {})
    }
    window.addEventListener("pointerdown", unlock)
    return () => window.removeEventListener("pointerdown", unlock)
  }, [])

  // Registra o service worker (necessário para instalar o app do lojista)
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then((r) => r.update().catch(() => {})).catch(() => {})
    }
  }, [])

  // Refresh the bell immediately when a pedido is cancelled/deleted in the app
  useEffect(() => {
    const onUpdated = () => {
      refreshNotifications()
      setOrderAlert(null)
      stopOrderSound()
    }
    window.addEventListener("notifications-updated", onUpdated)
    return () => window.removeEventListener("notifications-updated", onUpdated)
  }, [refreshNotifications])

  useEffect(() => {
    fetch("/api/auth/me", { credentials: 'include', cache: 'no-store' })
      .then(r => r.json())
      .then(data => {
        if (!data.success) { setAuthError(true); setTimeout(() => router.push("/login"), 500); return }
        setUser(data.user)
        setStore(data.store)
        setLoading(false)
      })
      .catch(() => { setAuthError(true); setTimeout(() => router.push("/login"), 500) })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    fetch("/api/trial/status").then(r => r.json()).then(data => {
      if (data.success) setTrial(data)
    })
  }, [])

  // Keep business hours / temp-closed status fresh so the "Aberta/Fechada"
  // indicator updates on its own (no page refresh needed)
  const refreshStoreConfig = useCallback(async () => {
    try {
      const r = await fetch("/api/store/settings", { cache: "no-store" })
      const data = await r.json()
      if (!data?.success) return
      setStore((prev: any) => prev ? {
        ...prev,
        businessHours: data.businessHours ?? prev.businessHours,
        isTempClosed: data.store?.isTempClosed ?? prev.isTempClosed,
        tempClosedMsg: data.store?.tempClosedMsg ?? prev.tempClosedMsg,
      } : prev)
    } catch {}
  }, [])

  useEffect(() => {
    if (!store?.slug) return
    refreshStoreConfig()
    const id = setInterval(refreshStoreConfig, 5000)
    const onVis = () => { if (document.visibilityState === "visible") refreshStoreConfig() }
    // Instant update when the settings screen saves hours
    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (detail?.businessHours) {
        setStore((prev: any) => prev ? { ...prev, businessHours: detail.businessHours } : prev)
      }
      refreshStoreConfig()
    }
    document.addEventListener("visibilitychange", onVis)
    window.addEventListener("store-config-updated", onUpdated)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", onVis)
      window.removeEventListener("store-config-updated", onUpdated)
    }
  }, [store?.slug, refreshStoreConfig])

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
  }

  // Open/closed is driven by business hours (no hours configured → open)
  const hasBusinessHours = store?.businessHours && store.businessHours.length > 0
  const storeOpen = !store?.isTempClosed && (!hasBusinessHours || isWithinBusinessHours(store.businessHours))

  const copyStoreLink = () => {
    const text = `${window.location.origin}/loja/${store?.slug}`
    const ta = document.createElement("textarea")
    ta.value = text
    ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0"
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    try { document.execCommand("copy") } catch {}
    document.body.removeChild(ta)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading && !authError) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-gray-50">
      <div className="animate-spin w-8 h-8 border-4 border-t-transparent rounded-full" style={{ borderColor: "var(--primary)", borderTopColor: "transparent" }} />
      <p className="text-sm text-gray-400">Carregando...</p>
    </div>
  )

  if (authError) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-gray-50">
      <p className="text-4xl">🔒</p>
      <p className="text-gray-500 text-sm">Sessão expirada. Redirecionando...</p>
    </div>
  )

  // Block access if trial expired (but allow plans and settings so they can add CPF and pay)
  const allowedWhenBlocked = ["/admin/planos", "/admin/configuracoes"]
  if (trial?.isBlocked && !allowedWhenBlocked.includes(pathname)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50 px-4">
        <p className="text-6xl">⛔</p>
        <h1 className="text-2xl font-bold text-red-600">Período de teste expirado</h1>
        <p className="text-gray-500 text-center max-w-md">
          Seu período de teste gratuito de 14 dias acabou. Para continuar usando o MenuJá e recebendo pedidos, escolha um plano."
        </p>
        <Link
          href="/admin/planos"
          className="px-6 py-3 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-700 transition"
        >
          Escolher Plano
        </Link>
        <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-gray-600 mt-2">
          Sair da conta
        </button>
      </div>
    )
  }

  const storeLink = store?.slug ? `${typeof window !== "undefined" ? window.location.origin : ""}/loja/${store.slug}` : ""

  return (
    <div className="min-h-screen bg-gray-50" style={{ "--primary": store?.primaryColor || "#e11d48", "--secondary": store?.secondaryColor || "#f0abfc", "--btn": store?.buttonColor || "#e11d48" } as any}>
      {/* ===== NEW ORDER ALERT ===== */}
      {orderAlert && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[70] w-[94%] max-w-md">
          <div className="animate-alert-in flex items-center gap-3 rounded-2xl bg-emerald-600 text-white shadow-2xl ring-4 ring-emerald-400/40 px-4 py-3">
            <span className="text-2xl animate-bell">🔔</span>
            <div className="flex-1 min-w-0">
              <p className="font-bold leading-tight">{orderAlert.title || "Novo pedido!"}</p>
              {orderAlert.message && <p className="text-sm text-white/90 truncate">{orderAlert.message}</p>}
            </div>
            <Link href="/admin/pedidos" onClick={() => { setOrderAlert(null); stopOrderSound() }}
              className="shrink-0 rounded-xl bg-white text-emerald-700 font-bold text-sm px-3 py-2 hover:bg-emerald-50 transition">
              Ver pedido
            </Link>
            <button onClick={() => { setOrderAlert(null); stopOrderSound() }} aria-label="Fechar"
              className="shrink-0 text-white/80 hover:text-white text-lg leading-none">✕</button>
          </div>
        </div>
      )}

      {/* ===== TOP BAR ===== */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="flex items-center justify-between px-4 py-2.5">
          {/* Lado esquerdo */}
          <span className="text-lg font-bold truncate max-w-[160px] sm:max-w-none" style={{ color: "var(--primary)" }}>
            🏪 {store?.name || "Minha Loja"}
          </span>

          {/* Lado direito */}
          <div className="flex items-center gap-2">
            {/* Notificações */}
            <div className="relative">
              <button onClick={() => setShowNotif(!showNotif)} className="relative p-1">
                <span className={`text-xl ${unread > 0 ? "animate-bell" : ""}`}>🔔</span>
                {unread > 0 && (
                  <>
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full animate-ping opacity-75" />
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  </>
                )}
              </button>
              {showNotif && (
                <div className="absolute right-0 top-10 w-80 bg-white rounded-xl shadow-lg border max-h-96 overflow-y-auto z-50"
                  onClick={e => e.stopPropagation()}>
                  <div className="p-3 border-b flex items-center justify-between">
                    <span className="font-bold text-sm">Notificações</span>
                    {unread > 0 && (
                      <button onClick={() => { markAllRead(); setShowNotif(false) }} className="text-xs" style={{ color: "var(--primary)" }}>Marcar como lidas</button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="p-4 text-center text-gray-400 text-sm">Nenhuma notificação</p>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`p-3 border-b text-sm ${!n.isRead ? "bg-rose-50" : ""}`}>
                        <p className="font-medium">{n.title}</p>
                        {n.message && <p className="text-gray-500 text-xs mt-0.5">{n.message}</p>}
                        <p className="text-gray-400 text-xs mt-1">{new Date(n.createdAt).toLocaleString("pt-BR")}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Status da loja */}
            <span className={`px-2.5 py-1.5 rounded-full text-xs font-medium sm:text-sm ${
              storeOpen ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}>
              {storeOpen ? "🟢 Aberta" : "🔴 Fechada"}
            </span>
            {store?.slug && (
              <a href={`/loja/${store.slug}`} target="_blank" className="hidden lg:inline text-sm text-gray-500">Ver loja ↗</a>
            )}
            <button onClick={handleLogout} className="hidden lg:inline text-sm text-gray-500 hover:text-red-600">Sair</button>
          </div>
        </div>
      </header>

      {/* ===== EXPIRY WARNING ===== */}
      {trial && !trial.isBlocked && trial.daysRemaining <= 3 && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">⏰</span>
              <p className="text-sm text-amber-800">
                <strong>{trial.isPaid ? "Plano" : "Teste"}</strong> expira em{" "}
                <strong>{trial.daysRemaining} dia{trial.daysRemaining !== 1 ? "s" : ""}</strong>
                {trial.planExpiresAt ? ` (${new Date(trial.planExpiresAt).toLocaleDateString("pt-BR")})` : ""}
                {trial.isPaid ? "" : ". Escolha um plano para continuar usando o MenuJá."}
              </p>
            </div>
            <Link href="/admin/planos"
              className="shrink-0 px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-bold hover:bg-amber-600 transition whitespace-nowrap">
              Ver Planos
            </Link>
          </div>
        </div>
      )}

      {/* ===== DESKTOP: Sidebar ===== */}
      <div className="hidden lg:flex">
        <aside className="sticky top-[52px] left-0 h-[calc(100vh-52px)] w-64 bg-white border-r overflow-y-auto">
          {store?.slug && (
            <div className="p-4 border-b">
              <p className="text-xs text-gray-500 mb-1">Link da sua loja</p>
              <div className="flex items-center gap-2">
                <code className="text-xs bg-gray-100 px-2 py-1.5 rounded flex-1 truncate select-all" title={storeLink}>
                  /loja/{store.slug}
                </code>
                <button
                  onClick={copyStoreLink}
                  className={`text-xs font-medium px-2 py-1 rounded transition ${
                    copied ? "bg-green-100 text-green-700" : "hover:bg-gray-50"
                  }`}>
                  {copied ? "✓ Copiado!" : "Copiar"}
                </button>
              </div>
            </div>
          )}
          <nav className="p-3 space-y-1">
            {menuItems.map(item => (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  pathname === item.href ? "text-white" : "text-gray-700 hover:bg-gray-50"
                }`} style={pathname === item.href ? { backgroundColor: "var(--primary)" } : {}}>
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="flex-1 p-6 max-w-5xl min-h-[calc(100vh-52px)]">
          {children}
        </main>
      </div>

      {/* ===== MOBILE: Content + Bottom Nav ===== */}
      <div className="lg:hidden">
        <main className="p-4 pb-20">
          {children}
        </main>

        {/* Bottom Tab Bar */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t z-40 flex safe-area-bottom">
          {menuItems.map(item => {
            const active = pathname === item.href
            return (
              <Link key={item.href} href={item.href}
                className={`flex-1 flex flex-col items-center py-2 pt-2.5 transition ${
                  active ? "" : "text-gray-400"
                }`} style={active ? { color: "var(--primary)" } : {}}>
                <span className="text-lg leading-none">{item.icon}</span>
                <span className={`text-[10px] mt-0.5 font-medium ${active ? "" : "text-gray-400"}`}>
                  {item.label}
                </span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* WhatsApp support button */}
      <a href="https://wa.me/5533999421853?text=Ol%C3%A1%2C%20preciso%20de%20ajuda%20com%20o%20MenuJ%C3%A1" target="_blank"
        className="fixed bottom-20 lg:bottom-6 right-4 z-50 w-14 h-14 bg-green-500 rounded-full shadow-lg flex items-center justify-center hover:bg-green-600 transition-all hover:scale-110"
        title="Falar com suporte no WhatsApp">
        <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>

    </div>
  )
}