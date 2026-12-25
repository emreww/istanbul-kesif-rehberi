import type { Metadata, Viewport } from 'next'
import { Libre_Bodoni, Public_Sans } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { SITE_URL } from '@/lib/site'
import RealtimeNotifications from '@/components/notifications/RealtimeNotifications'
import BanCheck from '@/components/auth/BanCheck'
import { SITE_NAME } from '@/lib/seo'

const display = Libre_Bodoni({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-display',
  display: 'swap',
})
const body = Public_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: "İstanbul'daki mekanları keşfet, puanla, yorumla",
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    siteName: SITE_NAME,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: { card: 'summary_large_image' },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Keşif İstanbul',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#0a2447',
}

const umamiScriptUrl = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL
const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="tr">
      <body
        className={`${display.variable} ${body.variable} font-sans antialiased min-h-dvh flex flex-col overflow-x-hidden pb-[env(safe-area-inset-bottom)]`}
      >
        <Navbar />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
        <BanCheck />
        <RealtimeNotifications />
        {process.env.NODE_ENV === 'production' && umamiScriptUrl && umamiWebsiteId && (
          <Script
            defer
            src={umamiScriptUrl}
            data-website-id={umamiWebsiteId}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  )
}