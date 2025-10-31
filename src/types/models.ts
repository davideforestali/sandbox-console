// Centralised domain models derived from the PRD so all features can share types.
export type Session = {
  token: string
  user: {
    name: string
  }
  exp: number // unix epoch (ms) for local expiry checks
}

export type ApiKeyStatus = 'active' | 'revoked' | 'rotated'

export type ApiKey = {
  id: string
  label?: string
  createdAt: string
  lastUsedAt?: string
  status: ApiKeyStatus
  masked: string
  // Full key is shown once and never persisted by design.
}

export type FeatureFlags = {
  experimentalLatencyPanel: boolean
}

export type UsageRow = {
  date: string
  keyId: string
  total: number
  s2xx: number
  s4xx: number
  s5xx: number
  p95?: number
}

