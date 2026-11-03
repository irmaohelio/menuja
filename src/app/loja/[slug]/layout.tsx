import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const store = await prisma.store.findUnique({
    where: { slug },
    select: { name: true, logo: true, primaryColor: true, description: true },
  })
  if (!store) return {}

  const name = store.name?.trim() || slug

  return {
    title: `${name} — Cardápio e Delivery`,
    description: store.description?.trim() || `Peça online em ${name}. Cardápio digital e delivery rápido.`,
    manifest: `/api/store/${slug}/manifest`,
    icons: store.logo ? { icon: [{ url: store.logo }], apple: [{ url: store.logo }] } : undefined,
    openGraph: {
      title: `${name} — Cardápio e Delivery`,
      description: store.description?.trim() || `Peça online em ${name}. Cardápio digital e delivery rápido.`,
      url: `https://menuja.app.br/loja/${slug}`,
      siteName: name,
      type: 'website',
      images: store.logo ? [{ url: store.logo, width: 512, height: 512 }] : undefined,
    },
    twitter: {
      card: 'summary',
      title: `${name} — Cardápio e Delivery`,
      description: store.description?.trim() || `Peça online em ${name}.`,
    },
    alternates: {
      canonical: `https://menuja.app.br/loja/${slug}`,
    },
  }
}

export default function LojaLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  return children
}
