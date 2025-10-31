import { useFeatureFlagStore } from '@/stores/featureFlagStore'

const DashboardPage = () => {
  const isLatencyPanelEnabled = useFeatureFlagStore(
    (state) => state.flags.experimentalLatencyPanel,
  )

  return (
    <section className="space-y-xl">
      <header className="space-y-sm">
        <h2 className="text-lg font-semibold text-fg">Dashboard</h2>
        <p className="max-w-3xl text-sm text-fg-muted">
          Quick overview meant to load instantly with synthetic numbers. Later milestones
          will replace placeholders below with KPI cards fed from the usage dataset.
        </p>
      </header>
      <div className="grid gap-lg md:grid-cols-3">
        <article className="rounded-xl bg-muted/40 p-lg">
          <p className="text-sm text-fg-muted">Active API Keys</p>
          <p className="mt-sm text-2xl font-semibold text-fg">--</p>
        </article>
        <article className="rounded-xl bg-muted/40 p-lg">
          <p className="text-sm text-fg-muted">Requests (7 days)</p>
          <p className="mt-sm text-2xl font-semibold text-fg">--</p>
        </article>
        <article className="rounded-xl bg-muted/40 p-lg">
          <p className="text-sm text-fg-muted">Error Rate</p>
          <p className="mt-sm text-2xl font-semibold text-fg">--</p>
        </article>
        {isLatencyPanelEnabled && (
          <article className="rounded-xl bg-brand/10 p-lg text-brand">
            <p className="text-sm font-medium uppercase tracking-wide">Latency p95</p>
            <p className="mt-sm text-2xl font-semibold text-brand">
              Feature flag reveals this metric.
            </p>
          </article>
        )}
      </div>
    </section>
  )
}

export default DashboardPage

