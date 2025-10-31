import type { ApiKey } from '@/types/models'
import type { ApiKeyWithSecret, CreateKeyParams } from '../types'

const KEY_PREFIX = 'sk_live_'
const RANDOM_LENGTH = 24

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'

const getCrypto = (): Crypto | undefined =>
  typeof globalThis === 'undefined' ? undefined : globalThis.crypto

const generateRandomChunk = (length: number): string => {
  let result = ''
  const cryptoObj = getCrypto()

  if (cryptoObj && 'getRandomValues' in cryptoObj) {
    const buffer = new Uint32Array(length)
    cryptoObj.getRandomValues(buffer)
    for (let i = 0; i < length; i += 1) {
      result += alphabet[buffer[i]! % alphabet.length]!
    }
  } else {
    for (let i = 0; i < length; i += 1) {
      result += alphabet[Math.floor(Math.random() * alphabet.length)]!
    }
  }

  return result
}

const randomUUID = (): string => {
  const cryptoObj = getCrypto()
  if (cryptoObj?.randomUUID) {
    return cryptoObj.randomUUID()
  }
  return `${Date.now().toString(36)}-${generateRandomChunk(12)}`
}

export const generateKeySecret = (): string => `${KEY_PREFIX}${generateRandomChunk(RANDOM_LENGTH)}`

export const maskSecret = (secret: string): string => {
  const suffix = secret.slice(-4)
  return `${KEY_PREFIX}****${suffix}`
}

const buildApiKey = ({ label }: CreateKeyParams, secret: string): ApiKey => {
  const now = new Date().toISOString()
  return {
    id: randomUUID(),
    label,
    createdAt: now,
    lastUsedAt: now,
    status: 'active',
    masked: maskSecret(secret),
  }
}

export const createKeyRecord = (params: CreateKeyParams): ApiKeyWithSecret => {
  const secret = generateKeySecret()
  return {
    key: buildApiKey(params, secret),
    secret,
  }
}
