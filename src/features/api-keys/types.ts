import type { ApiKey } from '@/types/models'

export type CreateKeyParams = {
  label?: string
}

export type ApiKeyWithSecret = {
  key: ApiKey
  secret: string
}

