import type { Metadata } from 'next'
import { LearnerAuthProvider } from '@/components/LearnerAuthProvider'

export const metadata: Metadata = {
  title: 'Learner Workspace',
  description: 'Private personal learning syllabus and progress tracker.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function LearnerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <LearnerAuthProvider>{children}</LearnerAuthProvider>
}
