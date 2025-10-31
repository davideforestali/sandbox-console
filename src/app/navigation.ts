// Route metadata drives sidebar + header; centralising keeps nav + router in sync.
export const appNavLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/api-keys', label: 'API Keys' },
  { to: '/usage', label: 'Usage' },
  { to: '/docs', label: 'Docs' },
  { to: '/dev', label: 'Dev Panel' },
] as const

