import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/config/storageKeys'
import { getBrowserStorage } from '@/lib/storage'
import type { Session } from '@/types/models'

const SESSION_TTL_MS = 24 * 60 * 60 * 1000

type SessionState = {
  session: Session | null
  signInAsGuest: (name?: string) => Session
  signOut: () => void
  isSessionValid: () => boolean
}

const createGuestSession = (name = 'Guest'): Session => ({
  token: crypto.randomUUID(),
  user: { name },
  exp: Date.now() + SESSION_TTL_MS,
})

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      session: null,
      signInAsGuest: (name) => {
        const nextSession = createGuestSession(name)
        set({ session: nextSession })
        return nextSession
      },
      signOut: () => {
        set({ session: null })
      },
      isSessionValid: () => {
        const current = get().session
        const isValid = Boolean(current && current.exp > Date.now())
        if (!isValid && current) {
          set({ session: null })
        }
        return isValid
      },
    }),
    {
      name: STORAGE_KEYS.session,
      version: 1,
      // Persisting relies on localStorage but we keep SSR-safety thanks to the fallback storage.
      storage: createJSONStorage(
        () => getBrowserStorage(),
      ),
      onRehydrateStorage: () => (state) => {
        if (!state?.session) return
        if (state.session.exp <= Date.now()) {
          state.session = null
        }
      },
    },
  ),
)
