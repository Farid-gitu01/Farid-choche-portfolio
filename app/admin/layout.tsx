import type { Metadata } from 'next'
import { AdminAuthProvider } from '@/components/AdminAuthProvider'

export const metadata: Metadata = {
  title: 'Admin Console',
  description: 'Portfolio administration console.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>
}
