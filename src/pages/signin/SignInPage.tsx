import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useSessionStore } from '@/stores/sessionStore'

const SignInPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const session = useSessionStore((state) => state.session)
  const isSessionValid = useSessionStore((state) => state.isSessionValid)
  const signInAsGuest = useSessionStore((state) => state.signInAsGuest)

  useEffect(() => {
    if (session && isSessionValid()) {
      // We redirect here to keep the guard lightweight and avoid double renders.
      navigate('/dashboard', { replace: true })
    }
  }, [session, isSessionValid, navigate])

  const handleContinueAsGuest = () => {
    const state = location.state as { from?: string } | undefined
    const target = state?.from ?? '/dashboard'
    signInAsGuest()
    navigate(target, { replace: true })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-xl">
      <div className="w-full max-w-md rounded-xl bg-surface p-xl shadow-xl">
        <header className="mb-lg space-y-sm text-center">
          <h1 className="text-xl font-semibold text-fg">Sandbox Console</h1>
          <p className="text-sm text-fg-muted">
            Demo sign-in keeps everything client-side so contributors can tinker without
            backend dependencies.
          </p>
        </header>
        <button
          onClick={handleContinueAsGuest}
          className="w-full rounded-xl bg-brand px-lg py-sm font-medium text-brand-foreground transition hover:opacity-90 focus-visible:outline focus-visible:outline-brand"
        >
          Continue as Guest
        </button>
        <p className="mt-md text-center text-xs text-fg-muted">
          Session persists in localStorage for 24h and is cleared when expired.
        </p>
      </div>
    </main>
  )
}

export default SignInPage
