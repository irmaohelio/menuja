import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: 'https://menuja.app.br',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: 'https://menuja.app.br/cadastro',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://menuja.app.br/login',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ]

  try {
    const stores = await prisma.store.findMany({
      where: { isActive: true, isBlocked: false },
      select: { slug: true, updatedAt: true },
      orderBy: { createdAt: 'desc' },
      take: 5000,
    })

    const storePages: MetadataRoute.Sitemap = stores.map((store) => ({
      url: `https://menuja.app.br/loja/${store.slug}`,
      lastModified: store.updatedAt,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }))

    return [...staticPages, ...storePages]
  } catch {
    return staticPages
  }
}
