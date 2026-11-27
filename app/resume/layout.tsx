import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Resume',
  description: 'Interactive ATS and HR resume preview and printable PDF export for Farid Choche.',
}

export default function ResumeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
