import type { Metadata, Viewport } from "next";
import { Sora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["400", "600", "700", "800"],
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#e11d48",
};

export const metadata: Metadata = {
  title: "MenuJá - Cardápio Digital Online | Crie sua Loja Grátis",
  description: "Crie seu cardápio digital e receba pedidos online. Ideal para pizzarias, lanchonetes, açaíterias e delivery. Teste grátis por 30 dias!",
  keywords: ["cardápio digital", "cardápio online", "delivery online", "loja virtual", "pedidos online", "cardápio delivery", "menu digital", "pizzaria online", "lanche delivery", "açaí online"],
  authors: [{ name: "MenuJá" }],
  creator: "MenuJá",
  metadataBase: new URL("https://menuja.app.br"),
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "MenuJá" },
  alternates: {
    canonical: "https://menuja.app.br",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://menuja.app.br",
    title: "MenuJá - Crie seu Cardápio Digital Grátis",
    description: "Receba pedidos online com seu próprio cardápio digital. Simples, rápido e sem complicação. Teste grátis por 30 dias!",
    siteName: "MenuJá",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MenuJá - Cardápio Digital",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MenuJá - Crie seu Cardápio Digital Grátis",
    description: "Receba pedidos online com seu próprio cardápio digital. Teste grátis por 30 dias!",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "0aJ2mdmITuxyuAWgOGC0B3YllHHSWKpcrk2gD43bTXM",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.__deferredInstallPrompt=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__deferredInstallPrompt=e;window.dispatchEvent(new Event('menuja-install-ready'));});window.addEventListener('appinstalled',function(){window.__appInstalled=true;});if('serviceWorker' in navigator){try{navigator.serviceWorker.register('/sw.js');}catch(e){}};(function(){var p=location.pathname;if(p.startsWith('/loja/')&&p.length>6){var slug=p.split('/loja/')[1].split(/[/?#]/)[0];if(slug){var l=document.createElement('link');l.rel='manifest';l.href='/api/store/'+slug+'/manifest';document.head.appendChild(l);}}})()`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "MenuJá",
              "description": "Crie seu cardápio digital e receba pedidos online",
              "url": "https://menuja.app.br",
              "applicationCategory": "BusinessApplication",
              "operatingSystem": "Web",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "BRL",
                "description": "Teste grátis por 30 dias"
              },
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.8",
                "ratingCount": "150"
              }
            })
          }}
        />
      </head>
      <body className={`bg-gray-50 text-gray-900 antialiased ${sora.variable} ${jakarta.variable}`}>{children}</body>
    </html>
  );
}
