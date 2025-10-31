import { useCallback } from 'react'
import { STORAGE_KEYS } from '@/config/storageKeys'
import { useFeatureFlagStore } from '@/stores/featureFlagStore'
import { useTelemetryStore } from '@/stores/telemetryStore'

const formatFlagLabel = (flagKey: string) =>
  flagKey
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase())

const DevPanelPage = () => {
  const flags = useFeatureFlagStore((state) => state.flags)
  const toggleFlag = useFeatureFlagStore((state) => state.toggleFlag)
  const setFlag = useFeatureFlagStore((state) => state.setFlag)
  const counters = useTelemetryStore((state) => state.counters)
  const resetTelemetry = useTelemetryStore((state) => state.reset)

  const handleReset = useCallback(() => {
    const confirmed = window.confirm(
      'Reset all sandbox data? This clears sessions, keys, flags, and telemetry counters.',
    )
    if (!confirmed) return

    Object.values(STORAGE_KEYS).forEach((storageKey) => {
      try {
        window.localStorage.removeItem(storageKey)
      } catch (error) {
        console.warn('Failed to remove storage key', storageKey, error)
      }
    })
    resetTelemetry()
    // Also reset in-memory Zustand stores so UI reflects cleared state immediately.
    setFlag('experimentalLatencyPanel', false)
    window.location.reload()
  }, [resetTelemetry, setFlag])

  return (
    <section className="space-y-xl" data-testid="dev-panel">
      <header className="space-y-sm">
        <h2 className="text-lg font-semibold text-fg">Developer Panel</h2>
        <p className="text-sm text-fg-muted">
          Toggle feature flags and inspect in-browser telemetry to see how the sandbox reacts.
          Counters highlight demo interactions and persist under <span className="font-mono text-xs">sandbox.telemetry</span>.
        </p>
      </header>

      <section className="space-y-md rounded-xl border border-muted/60 bg-surface p-lg">
        <h3 className="text-sm font-semibold text-fg">Feature flags</h3>
        <ul className="space-y-sm">
          {Object.entries(flags).map(([flagKey, value]) => (
            <li
              key={flagKey}
              className="flex items-center justify-between gap-md rounded-lg bg-muted/30 px-md py-sm"
            >
              <div>
                <p className="text-sm font-medium text-fg">{formatFlagLabel(flagKey)}</p>
                <p className="text-xs text-fg-muted">
                  Updates instantly and persists in localStorage.
                </p>
              </div>
              <label className="inline-flex items-center gap-sm text-sm text-fg">
                <span className="sr-only">Toggle {flagKey}</span>
                <input
                  type="checkbox"
                  className="h-5 w-10 cursor-pointer accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  checked={value}
                  onChange={() => toggleFlag(flagKey as keyof typeof flags)}
                  data-testid={`flag-toggle-${flagKey}`}
                />
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-md rounded-xl border border-muted/60 bg-surface p-lg">
        <h3 className="text-sm font-semibold text-fg">Telemetry (since reset)</h3>
        <div className="grid gap-md sm:grid-cols-3">
          <TelemetryTile
            label="API keys created"
            value={counters.apiKeysCreated}
            dataTestId="telemetry-keys"
          />
          <TelemetryTile
            label="Usage chart loads"
            value={counters.usageChartLoads}
            dataTestId="telemetry-usage"
          />
          <TelemetryTile
            label="Docs visits"
            value={counters.docsVisits}
            dataTestId="telemetry-docs"
          />
        </div>
        <p className="text-xs text-fg-muted">
          Counters increment when visitors interact with the app so you can demo how local analytics might work without a backend.
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-error/50 px-lg py-sm text-sm text-error transition hover:bg-error hover:text-error-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          data-testid="reset-demo"
        >
          Reset Demo State
        </button>
      </section>
    </section>
  )
}

type TileProps = {
  label: string
  value: number
  dataTestId: string
}

const TelemetryTile = ({ label, value, dataTestId }: TileProps) => (
  <div className="rounded-lg bg-muted/30 px-lg py-md" data-testid={dataTestId}>
    <p className="text-xs uppercase tracking-wide text-fg-muted">{label}</p>
    <p className="mt-xs text-xl font-semibold text-fg">{value}</p>
  </div>
)

export default DevPanelPage
