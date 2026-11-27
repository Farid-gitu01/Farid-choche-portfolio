import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Full collection of software engineering and web development projects by Farid Choche.',
}

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
