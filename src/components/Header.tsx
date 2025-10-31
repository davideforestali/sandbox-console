import { AnimatePresence, motion } from 'framer-motion'

type HeaderProps = {
  userName: string
  latencyEnabled: boolean
}

const Header = ({ userName, latencyEnabled }: HeaderProps) => {
  return (
    <header className="flex items-center justify-between border-b border-muted/60 bg-surface px-lg py-md">
      <div className="flex items-center gap-sm">
        <span className="text-sm font-semibold text-fg">Sandbox Console</span>
        <AnimatePresence initial={false}>
          {latencyEnabled && (
            <motion.span
              key="latency-badge"
              initial={{ opacity: 0, scale: 0.8, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -4 }}
              transition={{ duration: 0.2 }}
              className="inline-flex items-center rounded-full bg-brand/20 px-sm py-xs text-xs font-medium text-brand shadow-sm"
            >
              Latency p95 ON
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="flex items-center gap-sm">
        <span className="text-xs text-fg-muted">Signed in as</span>
        <span className="rounded-full bg-muted px-sm py-xs text-sm font-medium text-fg shadow-inner">
          {userName}
        </span>
      </div>
    </header>
  )
}

export default Header
