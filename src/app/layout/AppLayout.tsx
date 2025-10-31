import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { appNavLinks } from '../navigation'
import { useSessionStore } from '@/stores/sessionStore'
import { useFeatureFlagStore } from '@/stores/featureFlagStore'
import Header from '@/components/Header'

const AppLayout = () => {
  const navigate = useNavigate()
  const userName = useSessionStore((state) => state.session?.user.name ?? 'Guest')
  const signOut = useSessionStore((state) => state.signOut)
  const isLatencyFlagOn = useFeatureFlagStore(
    (state) => state.flags.experimentalLatencyPanel,
  )

  const handleSignOut = () => {
    signOut()
    navigate('/signin', { replace: true })
  }

  // Layout keeps navigation + header shell centralized so feature routes stay lean.
  return (
    <div className="flex min-h-screen bg-bg text-fg">
      <aside className="hidden w-60 flex-col border-r border-muted/60 bg-surface px-md py-xl md:flex">
        <div className="mb-xl text-lg font-semibold">Sandbox Console</div>
        <nav className="flex flex-1 flex-col gap-sm">
          {appNavLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                [
                  'rounded-lg px-lg py-sm text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/70 focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                  isActive
                    ? 'bg-brand text-brand-foreground shadow'
                    : 'text-fg-muted hover:bg-muted/50 hover:text-fg',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={handleSignOut}
          className="mt-xl rounded-lg bg-muted px-lg py-sm text-left text-sm text-fg transition hover:bg-error hover:text-error-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          Sign out
        </button>
      </aside>
      <div className="flex flex-1 flex-col">
        <Header userName={userName} latencyEnabled={isLatencyFlagOn} />
        <main className="flex-1 overflow-y-auto bg-surface px-xl py-xl">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
