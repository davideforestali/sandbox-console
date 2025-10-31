import { useMemo } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSessionStore } from '@/stores/sessionStore'

const SessionGate = () => {
  const session = useSessionStore((state) => state.session)
  const isSessionValid = useSessionStore((state) => state.isSessionValid)
  const location = useLocation()

  const hasValidSession = useMemo(() => {
    if (!session) return false
    return isSessionValid()
  }, [session, isSessionValid])

  if (!hasValidSession) {
    return (
      <Navigate
        to="/signin"
        replace
        state={
          location.pathname === '/'
            ? undefined
            : { from: `${location.pathname}${location.search}` }
        }
      />
    )
  }

  return <Outlet />
}

export default SessionGate
