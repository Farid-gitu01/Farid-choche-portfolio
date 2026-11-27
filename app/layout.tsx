import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { SITE_CONFIG } from '@/lib/site-config'
import MotionProvider from '@/components/MotionProvider'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050816',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: `${SITE_CONFIG.name} | ${SITE_CONFIG.defaultTitle}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description:
    'Portfolio of Farid Choche, Full Stack & Frontend Developer specializing in React, Next.js, TypeScript, and Node.js.',
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.siteUrl }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_CONFIG.siteUrl,
    siteName: `${SITE_CONFIG.name} Portfolio`,
    title: `${SITE_CONFIG.name} | ${SITE_CONFIG.defaultTitle}`,
    description:
      'Portfolio of Farid Choche, Full Stack & Frontend Developer specializing in React, Next.js, TypeScript, and Node.js.',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.name} | ${SITE_CONFIG.defaultTitle}`,
    description:
      'Portfolio of Farid Choche, Full Stack & Frontend Developer specializing in React, Next.js, TypeScript, and Node.js.',
  },
  icons: {
    icon: [
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark bg-background ${geistSans.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased">
        <MotionProvider>{children}</MotionProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
