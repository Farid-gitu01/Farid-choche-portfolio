export const SITE_CONFIG = {
  name: 'Farid Choche',
  shortName: 'FC',
  defaultTitle: 'Full Stack Developer',
  siteUrl: 'https://farid-choche-portfolio.vercel.app',
  github: 'https://github.com/Farid-gitu01',
  linkedin: 'https://www.linkedin.com/in/farid-choche-a410a4378',
} as const

export const SUPPORTED_ROLES = [
  { id: 'frontend', label: 'Frontend Developer' },
  { id: 'backend', label: 'Backend Developer' },
  { id: 'fullstack', label: 'Full Stack Developer' },
  { id: 'mern', label: 'MERN Stack Developer' },
  { id: 'softwareengineer', label: 'Software Engineer' },
  { id: 'dataanalyst', label: 'Data Analyst' },
] as const

export type RoleId = (typeof SUPPORTED_ROLES)[number]['id']
