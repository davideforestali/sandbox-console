import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/config/storageKeys'
import { getBrowserStorage } from '@/lib/storage'
import type { FeatureFlags } from '@/types/models'

type FeatureFlagState = {
  flags: FeatureFlags
  setFlag: <T extends keyof FeatureFlags>(key: T, value: FeatureFlags[T]) => void
  toggleFlag: (key: keyof FeatureFlags) => void
}

const defaultFlags: FeatureFlags = {
  experimentalLatencyPanel: false,
}

export const useFeatureFlagStore = create<FeatureFlagState>()(
  persist(
    (set) => ({
      flags: defaultFlags,
      setFlag: (key, value) =>
        set((state) => ({
          flags: {
            ...state.flags,
            [key]: value,
          },
        })),
      toggleFlag: (key) =>
        set((state) => ({
          flags: {
            ...state.flags,
            [key]: !state.flags[key],
          },
        })),
    }),
    {
      name: STORAGE_KEYS.featureFlags,
      storage: createJSONStorage(() => getBrowserStorage()),
      version: 1,
    },
  ),
)
