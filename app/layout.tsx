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
  themeColor: '#0A0B0F',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: `${SITE_CONFIG.name} | Frontend Developer`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description:
    'Portfolio of Farid Choche, Frontend Developer building clean, responsive, and user-friendly web experiences with React, Next.js, and TypeScript.',
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.siteUrl }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_CONFIG.siteUrl,
    siteName: `${SITE_CONFIG.name} Portfolio`,
    title: `${SITE_CONFIG.name} | Frontend Developer`,
    description:
      'Portfolio of Farid Choche, Frontend Developer building clean, responsive, and user-friendly web experiences with React, Next.js, and TypeScript.',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.name} | Frontend Developer`,
    description:
      'Portfolio of Farid Choche, Frontend Developer building clean, responsive, and user-friendly web experiences with React, Next.js, and TypeScript.',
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
    <html lang="en" className={`dark bg-[#0A0B0F] print:bg-white text-[#F5F7FA] print:text-black ${geistSans.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased bg-[#0A0B0F] print:bg-white text-[#F5F7FA] print:text-black selection:bg-[#B4FF39] selection:text-[#0A0B0F]">
        <MotionProvider>{children}</MotionProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
