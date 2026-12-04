"use client"
import Link from "next/link"
import Image from "next/image"
import { useState, useEffect, useRef, type ReactNode } from "react"

const features = [
  { icon: "🏪", title: "Crie sua loja em minutos", desc: "Sem saber programação. Cadastre nome, logo e comece a vender.", span: true },
  { icon: "📦", title: "Produtos organizados", desc: "Categorias, fotos, preços, tamanhos e adicionais.", span: true },
  { icon: "🔔", title: "Pedidos em tempo real", desc: "Receba notificações instantâneas no painel e no celular." },
  { icon: "💬", title: "WhatsApp integrado", desc: "Seus clientes falam direto com você pelo WhatsApp." },
  { icon: "⏰", title: "Horários flexíveis", desc: "Abra e feche quando quiser. Controle total do funcionamento." },
  { icon: "📊", title: "Relatórios de vendas", desc: "Acompanhe pedidos, faturamento e performance da loja." },
]

const steps = [
  { num: "01", title: "Crie sua conta", desc: "Grátis por 30 dias" },
  { num: "02", title: "Configure sua loja", desc: "Nome, logo e cores" },
  { num: "03", title: "Cadastre produtos", desc: "Fotos, preços e categorias" },
  { num: "04", title: "Compartilhe o link", desc: "WhatsApp e redes sociais" },
  { num: "05", title: "Receba pedidos", desc: "Notificações instantâneas" },
]

const plans = [
  {
    id: "monthly",
    name: "Mensal",
    price: 34.9,
    period: "mês",
    icon: "📅",
    popular: false,
    savings: null as string | null,
    features: [
      "Produtos ilimitados",
      "Pedidos ilimitados",
      "Link personalizado",
      "Suporte por WhatsApp",
      "Relatórios de vendas",
      "Sem marca d'água",
    ],
  },
  {
    id: "semiannual",
    name: "Semestral",
    price: 199.9,
    period: "6 meses",
    icon: "⭐",
    popular: true,
    savings: "Economia de R$ 9,50",
    features: [
      "Produtos ilimitados",
      "Pedidos ilimitados",
      "Link personalizado",
      "Suporte prioritário",
      "Relatórios avançados",
      "Sem marca d'água",
    ],
  },
  {
    id: "annual",
    name: "Anual",
    price: 374.9,
    period: "ano",
    icon: "🏢",
    popular: false,
    savings: "Economia de R$ 43,90",
    features: [
      "Produtos ilimitados",
      "Pedidos ilimitados",
      "Domínio próprio",
      "Suporte prioritário",
      "Relatórios avançados",
      "Sem marca d'água",
    ],
  },
]

const segments = [
  { emoji: "🍕", label: "Pizzaria", img: "/landing/pizza.webp" },
  { emoji: "🍔", label: "Lanches", img: "/landing/burger.webp" },
  { emoji: "🌮", label: "Salgados", img: "/landing/fries.webp" },
  { emoji: "🍱", label: "Marmitas", img: "/landing/salad.webp" },
  { emoji: "🍨", label: "Açaí", img: "/landing/acai.webp" },
  { emoji: "🎂", label: "Doces", img: "/landing/cake.webp" },
  { emoji: "🍺", label: "Bebidas", img: "/landing/soda.webp" },
  { emoji: "📦", label: "Outros", img: "/landing/icecream.webp" },
]

const testimonials = [
  { name: "Raquel Lopes", business: "Pizzaria Lopes", text: "Meus clientes pedem direto pelo cardápio online — tamanhos, bordas e meio a meio tudo certinho. Os pedidos chegam prontos no WhatsApp!", avatar: "👩‍🍳", rating: 5 },
  { name: "Júlio Brito", business: "Dbrito", text: "Com o preço de compra de cada produto e o relatório de receita mensal, agora sei exatamente quanto lucro por mês. Mudou meu jeito de gerenciar.", avatar: "👨‍💼", rating: 5 },
  { name: "Carla Santos", business: "Açaiteria Santos", text: "Em minutos montei a loja com as fotos dos açaís e sorvetes. Meus clientes adoram, e as vendas pelo WhatsApp aumentaram bastante!", avatar: "👩", rating: 5 },
]

const previewItems = [
  { img: "/landing/pizza.webp", name: "Pizza Margherita", price: "R$ 39,90", tag: null as string | null },
  { img: "/landing/soda.webp", name: "Coca-Cola 2L", price: "R$ 14,90", tag: null as string | null },
  { img: "/landing/acai.webp", name: "Açaí 500ml", price: "R$ 22,90", tag: "Popular" },
]

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add("reveal-in")
        observer.disconnect()
      }
    }, { threshold: 0.15 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

function CountUp({ end, suffix = "", duration = 2000 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true
        const start = Date.now()
        const animate = () => {
          const elapsed = Date.now() - start
          const progress = Math.min(elapsed / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          setCount(Math.floor(eased * end))
          if (progress < 1) requestAnimationFrame(animate)
        }
        requestAnimationFrame(animate)
      }
    }, { threshold: 0.5 })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [end, duration])

  return <span ref={ref}>{count}{suffix}</span>
}

function ArrowCircle({ dark = false }: { dark?: boolean }) {
  return (
    <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1 group-hover:-translate-y-[2px] group-hover:scale-110 ${dark ? "bg-white/10" : "bg-black/5"}`}>
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
      </svg>
    </span>
  )
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 text-rose-600 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em]">
      {children}
    </span>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FFFDFB] text-gray-900 overflow-hidden">
      {/* Nav flutuante */}
      <header className="fixed top-4 left-0 right-0 z-50 px-4">
        <nav className="max-w-5xl mx-auto flex items-center justify-between gap-3 bg-white/80 backdrop-blur-xl rounded-full border border-black/5 shadow-[0_12px_40px_-12px_rgba(225,29,72,0.12)] pl-5 pr-2 py-2">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white shadow-[0_8px_20px_-6px_rgba(225,29,72,0.5)]">
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <span className="text-xl font-heading font-extrabold bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent">MenuJá</span>
          </Link>
          <div className="flex gap-1 items-center">
            <Link href="/login" className="hidden sm:block px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-rose-600 transition-colors duration-500">Entrar</Link>
            <Link href="/cadastro" className="group flex items-center gap-2.5 bg-gray-900 text-white rounded-full pl-5 pr-2 py-2 text-sm font-bold hover:bg-gray-800 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97]">
              Criar loja grátis
              <ArrowCircle dark />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero editorial */}
      <section className="relative pt-32 pb-20 md:pt-44 md:pb-28 px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-rose-50/70 via-[#FFFDFB] to-[#FFFDFB]" />
        <div className="absolute top-[-10%] left-[-15%] w-[600px] h-[600px] bg-gradient-to-br from-rose-200/40 to-pink-200/30 rounded-full blur-3xl" />
        <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-gradient-to-br from-amber-100/50 to-rose-100/40 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1.05fr_0.95fr] gap-14 lg:gap-10 items-center">
          <div className="text-center lg:text-left">
            <Reveal>
              <div className="inline-flex items-center gap-2.5 bg-white border border-rose-100 text-rose-700 px-4 py-2 rounded-full text-sm font-semibold shadow-[0_10px_30px_-12px_rgba(225,29,72,0.25)] mb-7">
                <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                30 dias grátis • sem cartão de crédito
              </div>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="font-heading text-[2.75rem] leading-[1.02] md:text-6xl lg:text-[4.4rem] font-extrabold mb-7">
                Seu cardápio digital{" "}
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-rose-600 via-pink-500 to-rose-500 bg-clip-text text-transparent">pronto em minutos</span>
                  <svg className="absolute -bottom-2 left-0 w-full" height="12" viewBox="0 0 300 12" fill="none" preserveAspectRatio="none">
                    <path d="M2 9C60 3 120 2 180 5C220 7 260 8 298 4" stroke="#fb7185" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="text-lg md:text-xl text-gray-500 mb-9 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                Crie sua loja online, cadastre seus produtos e receba pedidos pelo WhatsApp. Simples, rápido e sem complicação.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link href="/cadastro" className="group flex items-center justify-center gap-2.5 px-7 py-4 bg-gray-900 text-white rounded-full font-bold text-lg hover:bg-gray-800 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] shadow-[0_24px_50px_-16px_rgba(17,17,17,0.45)] active:scale-[0.98]">
                  Começar agora
                  <ArrowCircle dark />
                </Link>
                <Link href="/login" className="px-8 py-4 border border-black/10 bg-white text-gray-700 rounded-full font-bold text-lg hover:border-rose-200 hover:text-rose-600 hover:shadow-[0_20px_45px_-18px_rgba(225,29,72,0.35)] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]">
                  Já tenho conta
                </Link>
              </div>
            </Reveal>
            <Reveal delay={320}>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 justify-center lg:justify-start text-sm text-gray-400 font-medium">
                <span>✓ Sem taxa de adesão</span>
                <span>✓ Cancele quando quiser</span>
                <span>✓ Suporte no WhatsApp</span>
              </div>
            </Reveal>
          </div>

          {/* Colagem: fotos reais + mockup do celular */}
          <div className="relative flex justify-center lg:justify-end">
            <Reveal delay={120} className="relative">
              {/* Foto grande atrás */}
              <div className="absolute -top-6 -left-10 lg:-left-24 w-44 h-56 md:w-52 md:h-64 rounded-[2rem] overflow-hidden shadow-[0_30px_60px_-20px_rgba(17,17,17,0.35)] rotate-[-4deg] hidden sm:block ring-1 ring-black/5">
                <Image src="/landing/burger2.webp" alt="Lanche artesanal" fill sizes="220px" className="object-cover" />
              </div>
              {/* Pílula de foto */}
              <div className="absolute -bottom-8 -left-4 lg:-left-16 w-36 h-24 rounded-2xl overflow-hidden shadow-[0_24px_50px_-18px_rgba(17,17,17,0.35)] rotate-[3deg] hidden sm:block ring-1 ring-black/5">
                <Image src="/landing/acai.webp" alt="Açaí" fill sizes="150px" className="object-cover" />
              </div>

              {/* Celular */}
              <div className="relative w-[290px] bg-gray-900 rounded-[2.5rem] p-2 shadow-[0_50px_100px_-25px_rgba(17,17,17,0.5)]">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-gray-900 rounded-b-2xl z-10" />
                <div className="bg-white rounded-[2rem] overflow-hidden">
                  <div className="bg-gradient-to-r from-rose-500 to-pink-500 p-5 pt-8">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-2xl backdrop-blur-sm">🍕</div>
                      <div>
                        <p className="font-bold text-white text-sm leading-tight">Pizzaria do Zé</p>
                        <span className="text-[10px] bg-emerald-400/30 text-emerald-50 px-2 py-0.5 rounded-full font-medium">● Aberta agora</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.15em]">Destaques</p>
                    {previewItems.map((it) => (
                      <div key={it.name} className="flex items-center gap-3 p-2.5 rounded-2xl bg-gray-50 border border-black/5">
                        <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm shrink-0">
                          <Image src={it.img} alt={it.name} width={48} height={48} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold leading-tight truncate">{it.name}</p>
                          <p className="text-xs font-bold text-rose-600 mt-0.5">{it.price}</p>
                        </div>
                        {it.tag && <span className="text-[9px] bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full font-bold">{it.tag}</span>}
                        <div className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-bold shrink-0">+</div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 pb-5">
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs p-3 flex items-center gap-2.5 font-medium">
                      <span className="text-base animate-bounce">🔔</span>
                      <div>
                        <p className="font-bold">Novo pedido!</p>
                        <p className="text-emerald-600/70 text-[10px]">#128 • R$ 67,80</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card flutuante */}
              <div className="absolute top-10 -right-2 lg:-right-10 bg-white rounded-2xl px-4 py-3 shadow-[0_24px_50px_-18px_rgba(17,17,17,0.3)] border border-black/5 rotate-[2deg] hidden md:block">
                <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Vendas hoje</p>
                <p className="text-lg font-heading font-extrabold text-gray-900">R$ 1.284,00</p>
                <p className="text-[11px] text-emerald-500 font-bold">▲ 18% vs ontem</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Números */}
      <section className="px-4">
        <Reveal>
          <div className="max-w-5xl mx-auto bg-white rounded-[2rem] border border-black/5 shadow-[0_30px_80px_-30px_rgba(17,17,17,0.18)] px-6 py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <p className="text-3xl md:text-4xl font-heading font-extrabold text-gray-900"><CountUp end={500} suffix="+" /></p>
                <p className="text-sm text-gray-500 mt-1.5 font-medium">Lojas criadas</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-heading font-extrabold text-gray-900"><CountUp end={12} suffix="k+" /></p>
                <p className="text-sm text-gray-500 mt-1.5 font-medium">Pedidos feitos</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-heading font-extrabold text-gray-900"><CountUp end={98} suffix="%" /></p>
                <p className="text-sm text-gray-500 mt-1.5 font-medium">Satisfação</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-heading font-extrabold text-gray-900"><CountUp end={5} suffix=" min" /></p>
                <p className="text-sm text-gray-500 mt-1.5 font-medium">Para configurar</p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Segmentos com fotos reais */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <Reveal><Eyebrow>Para todo tipo de negócio</Eyebrow></Reveal>
            <Reveal delay={80}>
              <h2 className="font-heading text-4xl md:text-5xl font-extrabold mt-5 mb-4">Qual é o seu?</h2>
              <p className="text-gray-500 max-w-md mx-auto text-lg">Funciona para qualquer tipo de delivery ou cardápio digital.</p>
            </Reveal>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {segments.map((s, i) => (
              <Reveal key={s.label} delay={i * 60}>
                <div className="group relative h-40 md:h-48 rounded-[1.75rem] overflow-hidden ring-1 ring-black/5 shadow-[0_20px_50px_-22px_rgba(17,17,17,0.3)] cursor-default">
                  <Image src={s.img} alt={s.label} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.08]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 via-gray-900/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 flex items-center gap-2">
                    <span className="text-xl">{s.emoji}</span>
                    <p className="font-bold text-white text-sm">{s.label}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Recursos — bento assimétrico */}
      <section className="py-24 px-4 bg-gradient-to-b from-white to-rose-50/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <Reveal><Eyebrow>Recursos</Eyebrow></Reveal>
            <Reveal delay={80}>
              <h2 className="font-heading text-4xl md:text-5xl font-extrabold mt-5 mb-4">Tudo que você precisa</h2>
              <p className="text-gray-500 max-w-md mx-auto text-lg">Ferramentas completas pra gerenciar seu negócio online.</p>
            </Reveal>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 70} className={f.span ? "lg:col-span-1" : ""}>
                <div className={`group h-full bg-white/70 rounded-[1.75rem] p-2 ring-1 ring-black/5 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-[0_30px_70px_-25px_rgba(225,29,72,0.28)] hover:-translate-y-1`}>
                  <div className="h-full rounded-[calc(1.75rem-0.5rem)] bg-white p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center text-2xl mb-5 shadow-[0_14px_30px_-10px_rgba(225,29,72,0.5)] transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-110 group-hover:rotate-[-4deg]">
                      {f.icon}
                    </div>
                    <h3 className="font-heading font-bold text-lg mb-1.5 text-gray-900">{f.title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <Reveal><Eyebrow>Como funciona</Eyebrow></Reveal>
            <Reveal delay={80}>
              <h2 className="font-heading text-4xl md:text-5xl font-extrabold mt-5 mb-4">Do zero ao primeiro pedido</h2>
              <p className="text-gray-500 max-w-md mx-auto text-lg">5 passos simples. Nenhuma complicação.</p>
            </Reveal>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-5 gap-8">
            {steps.map((s, i) => (
              <Reveal key={s.num} delay={i * 90}>
                <div className="relative text-center group">
                  {i < steps.length - 1 && <div className="hidden md:block absolute top-8 left-[62%] w-[76%] border-t-2 border-dashed border-rose-200/70" />}
                  <div className="relative z-10 w-16 h-16 mx-auto rounded-2xl bg-white border border-black/5 shadow-[0_18px_40px_-16px_rgba(17,17,17,0.25)] flex items-center justify-center font-heading font-extrabold text-lg text-gray-900 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:bg-gray-900 group-hover:text-white group-hover:scale-105 group-hover:rotate-[-3deg]">
                    {s.num}
                  </div>
                  <p className="mt-4 font-bold text-gray-900 text-sm">{s.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Planos */}
      <section className="py-24 px-4 bg-gray-950 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[480px] h-[480px] bg-rose-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[480px] h-[480px] bg-pink-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <Reveal>
              <span className="inline-flex items-center gap-2 bg-white/10 border border-white/10 px-4 py-2 rounded-full text-sm font-semibold mb-6 backdrop-blur-sm">
                🎁 30 dias grátis para testar
              </span>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="font-heading text-4xl md:text-5xl font-extrabold">Planos simples e transparentes</h2>
              <p className="text-gray-400 mt-4 text-lg">Sem surpresas. Cancele quando quiser.</p>
            </Reveal>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 items-start">
            {plans.map((plan, i) => (
              <Reveal key={plan.id} delay={i * 100}>
                <div className={`group relative h-full rounded-[2rem] p-1.5 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-2 ${plan.popular ? "bg-gradient-to-b from-rose-500 to-pink-500 shadow-[0_40px_90px_-25px_rgba(225,29,72,0.55)] sm:-mt-4" : "bg-white/10 ring-1 ring-white/10"}`}>
                  {plan.popular && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-white text-rose-600 text-xs font-bold px-4 py-1.5 rounded-full whitespace-nowrap shadow-lg">
                      ⭐ MAIS POPULAR
                    </span>
                  )}
                  <div className={`h-full rounded-[calc(2rem-0.375rem)] p-7 flex flex-col ${plan.popular ? "bg-white text-gray-800" : "bg-gray-900/60 text-white"}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-4 ${plan.popular ? "bg-rose-50" : "bg-white/10"}`}>{plan.icon}</div>
                    <h3 className={`text-lg font-heading font-bold ${plan.popular ? "text-gray-900" : "text-white"}`}>{plan.name}</h3>
                    <div className="mt-3">
                      <span className={`text-4xl font-heading font-extrabold ${plan.popular ? "text-gray-900" : "text-white"}`}>R$ {plan.price.toFixed(2).replace(".", ",")}</span>
                      <span className={`text-sm ${plan.popular ? "text-gray-400" : "text-gray-400"}`}>/{plan.period}</span>
                    </div>
                    {plan.savings ? (
                      <p className="text-xs font-semibold text-emerald-600 mt-2 bg-emerald-50 px-3 py-1 rounded-full inline-block">💰 {plan.savings}</p>
                    ) : (
                      <p className="text-xs text-transparent mt-2 select-none">.</p>
                    )}
                    <ul className={`text-sm space-y-3 my-6 flex-1 ${plan.popular ? "text-gray-600" : "text-gray-300"}`}>
                      {plan.features.map((f, j) => (
                        <li key={j} className="flex gap-2.5 items-center">
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 ${plan.popular ? "bg-emerald-100 text-emerald-600" : "bg-emerald-400/15 text-emerald-300"}`}>✓</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/cadastro"
                      className={`group/btn flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-bold transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] ${plan.popular ? "bg-gray-900 text-white hover:bg-gray-800 shadow-[0_18px_40px_-14px_rgba(17,17,17,0.5)]" : "bg-white/10 text-white hover:bg-white/20 ring-1 ring-white/10"}`}
                    >
                      Começar grátis
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <Reveal><Eyebrow>Depoimentos</Eyebrow></Reveal>
            <Reveal delay={80}>
              <h2 className="font-heading text-4xl md:text-5xl font-extrabold mt-5">Quem usa, recomenda</h2>
            </Reveal>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 90}>
                <div className="group h-full bg-white rounded-[1.75rem] p-2 ring-1 ring-black/5 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-[0_30px_70px_-25px_rgba(17,17,17,0.25)] hover:-translate-y-1">
                  <div className="h-full rounded-[calc(1.75rem-0.5rem)] p-6">
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <span key={j} className="text-amber-400 text-sm">★</span>
                      ))}
                    </div>
                    <p className="text-gray-600 leading-relaxed text-[15px]">
                      <span className="font-heading text-3xl text-rose-200 leading-none align-top mr-1">“</span>
                      {t.text}
                    </p>
                    <div className="flex items-center gap-3 mt-6 pt-5 border-t border-black/5">
                      <div className="w-11 h-11 rounded-full bg-rose-50 flex items-center justify-center text-xl">{t.avatar}</div>
                      <div>
                        <p className="font-bold text-sm text-gray-900">{t.name}</p>
                        <p className="text-xs text-gray-400">{t.business}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="pb-24 px-4">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <div className="relative bg-gray-950 rounded-[2.5rem] px-8 py-16 md:p-16 overflow-hidden text-center">
              <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/15 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-500/15 rounded-full blur-3xl" />
              <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-[2rem] overflow-hidden rotate-[8deg] opacity-25 hidden md:block ring-1 ring-white/10">
                <Image src="/landing/pizza.webp" alt="" fill sizes="224px" className="object-cover" />
              </div>
              <div className="relative">
                <h2 className="font-heading text-4xl md:text-5xl font-extrabold text-white mb-5 leading-[1.08]">Pronto para vender mais?</h2>
                <p className="text-gray-400 text-lg mb-9 max-w-md mx-auto">Junte-se a centenas de lojistas que já estão recebendo pedidos online.</p>
                <Link href="/cadastro" className="group inline-flex items-center gap-2.5 px-8 py-4 bg-white text-gray-900 rounded-full font-bold text-lg hover:shadow-[0_30px_70px_-20px_rgba(255,255,255,0.35)] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98]">
                  Começar agora — é grátis
                  <ArrowCircle />
                </Link>
                <p className="mt-5 text-gray-500 text-sm font-medium">30 dias grátis • Sem cartão de crédito</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#FFFDFB] border-t border-black/5 px-4 pt-16 pb-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-10">
            <div className="text-center md:text-left">
              <div className="flex items-center gap-2.5 justify-center md:justify-start">
                <div className="w-9 h-9 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center">
                  <svg className="w-[18px] h-[18px] text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <span className="text-xl font-heading font-extrabold text-gray-900">MenuJá</span>
              </div>
              <p className="text-sm mt-3 max-w-xs text-gray-500">Seu cardápio digital e delivery em minutos.</p>
            </div>
            <div className="flex gap-12 text-center md:text-left">
              <div>
                <p className="text-gray-900 font-bold text-sm mb-4">Produto</p>
                <div className="space-y-2.5">
                  <Link href="/cadastro" className="block text-sm text-gray-500 hover:text-rose-600 transition-colors duration-500">Criar loja</Link>
                  <Link href="/login" className="block text-sm text-gray-500 hover:text-rose-600 transition-colors duration-500">Entrar</Link>
                  <Link href="/cadastro" className="block text-sm text-gray-500 hover:text-rose-600 transition-colors duration-500">Preços</Link>
                </div>
              </div>
              <div>
                <p className="text-gray-900 font-bold text-sm mb-4">Suporte</p>
                <div className="space-y-2.5">
                  <a href="https://wa.me/5533999421853?text=Ol%C3%A1%2C%20quero%20saber%20mais%20sobre%20o%20MenuJ%C3%A1" target="_blank" rel="noopener noreferrer" className="block text-sm text-gray-500 hover:text-rose-600 transition-colors duration-500">WhatsApp</a>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-black/5 mt-12 pt-8 text-center text-xs text-gray-400">
            © 2026 MenuJá. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  )
}
