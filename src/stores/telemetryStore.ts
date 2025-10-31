import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/config/storageKeys'
import { getBrowserStorage } from '@/lib/storage'

export type TelemetryCounters = {
  apiKeysCreated: number
  usageChartLoads: number
  docsVisits: number
}

type TelemetryState = {
  counters: TelemetryCounters
  increment: (counter: keyof TelemetryCounters) => void
  reset: () => void
}

const defaultCounters: TelemetryCounters = {
  apiKeysCreated: 0,
  usageChartLoads: 0,
  docsVisits: 0,
}

export const useTelemetryStore = create<TelemetryState>()(
  persist(
    (set) => ({
      counters: defaultCounters,
      increment: (counter) =>
        set((state) => ({
          counters: {
            ...state.counters,
            [counter]: state.counters[counter] + 1,
          },
        })),
      reset: () =>
        set({
          counters: defaultCounters,
        }),
    }),
    {
      name: STORAGE_KEYS.telemetry,
      storage: createJSONStorage(() => getBrowserStorage()),
      version: 1,
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...(persistedState as TelemetryState),
      }),
    },
  ),
)
