import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/config/storageKeys'
import { getBrowserStorage } from '@/lib/storage'
import type { ApiKey } from '@/types/models'
import { createKeyRecord } from '@/features/api-keys/lib/keys'
import type { ApiKeyWithSecret, CreateKeyParams } from '@/features/api-keys/types'
import { useTelemetryStore } from '@/stores/telemetryStore'

type KeyStoreState = {
  keys: ApiKey[]
  createKey: (params: CreateKeyParams) => ApiKeyWithSecret
  regenerateKey: (id: string) => ApiKeyWithSecret | null
  revokeKey: (id: string) => void
}

const markRotated = (key: ApiKey): ApiKey => ({
  ...key,
  status: 'rotated',
  lastUsedAt: new Date().toISOString(),
})

export const useKeyStore = create<KeyStoreState>()(
  persist(
    (set, get) => ({
      keys: [],
      createKey: (params) => {
        const record = createKeyRecord(params)
        set((state) => ({
          keys: [record.key, ...state.keys],
        }))
        useTelemetryStore.getState().increment('apiKeysCreated')
        return record
      },
      regenerateKey: (id) => {
        const existing = get().keys.find((key) => key.id === id)
        if (!existing) return null
        const rotatedKey = markRotated(existing)
        const nextRecord = createKeyRecord({ label: existing.label })
        set((state) => ({
          keys: [
            nextRecord.key,
            ...state.keys.map((key) => (key.id === id ? rotatedKey : key)),
          ],
        }))
        return nextRecord
      },
      revokeKey: (id) => {
        set((state) => ({
          keys: state.keys.map((key) =>
            key.id === id
              ? {
                  ...key,
                  status: 'revoked',
                }
              : key,
          ),
        }))
      },
    }),
    {
      name: STORAGE_KEYS.apiKeys,
      storage: createJSONStorage(() => getBrowserStorage()),
      version: 1,
      onRehydrateStorage:
        () =>
        (state): void => {
          if (!state) return
          state.keys = (state.keys ?? []).sort((a, b) =>
            a.createdAt > b.createdAt ? -1 : 1,
          )
        },
    },
  ),
)
