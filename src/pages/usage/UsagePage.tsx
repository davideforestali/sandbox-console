import { lazy, Suspense, useEffect, useRef } from 'react'
import clsx from 'clsx'
import UsageTable from '@/components/UsageTable'
import { useFeatureFlagStore } from '@/stores/featureFlagStore'
import { useUsageData } from '@/features/usage/hooks/useUsageData'
import { useTelemetryStore } from '@/stores/telemetryStore'

const UsageChart = lazy(() => import('@/components/UsageChart'))

const FILTERS = [
  { label: 'Last 7 days', value: 7 as const },
  { label: 'Last 30 days', value: 30 as const },
  { label: 'Last 90 days', value: 90 as const },
]

const UsagePage = () => {
  const latencyEnabled = useFeatureFlagStore(
    (state) => state.flags.experimentalLatencyPanel,
  )
  const incrementTelemetry = useTelemetryStore((state) => state.increment)
  const {
    status,
    error,
    timeRange,
    setTimeRange,
    clearFilter,
    filteredRows,
    chartData,
    summary,
    simulateError,
    retry,
  } = useUsageData()

  const hasRecordedLoad = useRef(false)

  useEffect(() => {
    if (!hasRecordedLoad.current && status === 'ready' && chartData.length > 0) {
      incrementTelemetry('usageChartLoads')
      hasRecordedLoad.current = true
    }
  }, [status, chartData.length, incrementTelemetry])

  const isLoading = status === 'loading'
  const isError = status === 'error'
  const showEmpty = status === 'ready' && filteredRows.length === 0

  return (
    <section className="space-y-xl" data-testid="usage-page">
      <header className="space-y-sm">
        <h2 className="text-lg font-semibold text-fg">Usage & Analytics</h2>
        <p className="text-sm text-fg-muted">
          Inspect synthetic request metrics for each API key. Filters operate on the
          dataset’s latest date to keep time travel scenarios deterministic.
        </p>
      </header>

      <div className="grid gap-lg md:grid-cols-3">
        <div className="rounded-xl bg-muted/40 p-lg" data-testid="usage-total-card">
          <p className="text-xs text-fg-muted uppercase tracking-wide">Total requests</p>
          <p
            className="mt-sm text-2xl font-semibold text-fg"
            data-testid="usage-total-value"
          >
            {summary.totalRequests}
          </p>
        </div>
        <div className="rounded-xl bg-muted/40 p-lg" data-testid="usage-success-card">
          <p className="text-xs text-fg-muted uppercase tracking-wide">Success rate</p>
          <p
            className="mt-sm text-2xl font-semibold text-success"
            data-testid="usage-success-value"
          >
            {summary.successRate}%
          </p>
        </div>
        {latencyEnabled && (
          <div className="rounded-xl bg-brand/10 p-lg text-brand" data-testid="usage-latency-card">
            <p className="text-xs font-medium uppercase tracking-wide">Latency p95</p>
            <p className="mt-sm text-2xl font-semibold">
              {summary.avgLatency !== undefined ? `${summary.avgLatency} ms` : 'No samples'}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-sm">
        <span className="text-xs font-medium uppercase tracking-wide text-fg-muted">
          Time range
        </span>
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setTimeRange(filter.value)}
            className={clsx(
              'rounded-lg px-md py-xs text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
              timeRange === filter.value
                ? 'bg-brand text-brand-foreground'
                : 'bg-muted/40 text-fg-muted hover:text-fg',
            )}
            data-testid={`filter-${filter.value}`}
          >
            {filter.label}
          </button>
        ))}
        <button
          type="button"
          onClick={clearFilter}
          className="rounded-lg px-md py-xs text-sm text-fg-muted underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          data-testid="filter-clear"
        >
          Clear filter
        </button>
        <div className="ml-auto flex items-center gap-sm">
          <button
            type="button"
            onClick={simulateError}
            className="rounded-lg border border-warning/60 px-md py-xs text-xs text-warning transition hover:bg-warning/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            data-testid="simulate-error"
          >
            Simulate error
          </button>
        </div>
      </div>

      {isError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-md rounded-md border border-error/40 bg-error/10 px-lg py-sm text-sm text-error"
          data-testid="usage-error"
        >
          <span>{error ?? 'Unable to load usage data.'}</span>
          <button
            type="button"
            onClick={retry}
            className="rounded-md border border-error/40 px-md py-xs text-xs text-error-foreground transition hover:bg-error focus-visible:outline focus-visible:outline-error"
            data-testid="retry-load"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading && (
        <div className="space-y-lg">
          <div className="h-80 animate-pulse rounded-xl bg-muted/20" />
          <div className="h-64 animate-pulse rounded-xl bg-muted/20" />
        </div>
      )}

      {showEmpty && (
        <div
          className="space-y-md rounded-xl border border-dashed border-muted/60 bg-surface p-xl text-center text-sm text-fg-muted"
          data-testid="usage-empty"
        >
          <p>No data in range. Try a different filter.</p>
          <button
            type="button"
            onClick={() => setTimeRange(30)}
            className="rounded-md bg-brand px-lg py-xs text-sm font-medium text-brand-foreground transition hover:opacity-90 focus-visible:outline focus-visible:outline-brand"
            data-testid="usage-reset"
          >
            Reset to 30 days
          </button>
        </div>
      )}

      {!isLoading && !isError && !showEmpty && (
        <>
          <div data-testid="usage-chart">
            <Suspense fallback={<div className="h-80 animate-pulse rounded-xl bg-muted/20" />}>
              <UsageChart data={chartData} showLatency={latencyEnabled} />
            </Suspense>
          </div>
          <div data-testid="usage-table">
            <UsageTable rows={filteredRows} showLatency={latencyEnabled} />
          </div>
        </>
      )}
    </section>
  )
}

export default UsagePage
