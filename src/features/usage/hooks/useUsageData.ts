import { useCallback, useEffect, useMemo, useState } from 'react'
import type { UsageRow } from '@/types/models'

export type UsageTimeRange = 7 | 30 | 90 | 'none'

type UsageStatus = 'loading' | 'ready' | 'error'

export type UsageChartDatum = {
  date: string
  total: number
  s2xx: number
  s4xx: number
  s5xx: number
  p95?: number
}

type UsageState = {
  status: UsageStatus
  error: string | null
  rawRows: UsageRow[]
}

const sortByDate = (rows: UsageRow[]): UsageRow[] =>
  [...rows].sort((a, b) => a.date.localeCompare(b.date))

type Aggregate = UsageChartDatum & { latencySamples: number[] }

const aggregateByDate = (rows: UsageRow[]): UsageChartDatum[] => {
  const map = new Map<string, Aggregate>()
  rows.forEach((row) => {
    const current = map.get(row.date) ?? {
      date: row.date,
      total: 0,
      s2xx: 0,
      s4xx: 0,
      s5xx: 0,
      p95: undefined,
      latencySamples: [],
    }
    current.total += row.total
    current.s2xx += row.s2xx
    current.s4xx += row.s4xx
    current.s5xx += row.s5xx
    if (typeof row.p95 === 'number') {
      current.latencySamples.push(row.p95)
    }
    map.set(row.date, current)
  })

  return [...map.values()]
    .map((value) => {
      const samples = value.latencySamples
      const p95 =
        samples.length > 0 ? Math.round(samples.reduce((acc, s) => acc + s, 0) / samples.length) : undefined
      return {
        date: value.date,
        total: value.total,
        s2xx: value.s2xx,
        s4xx: value.s4xx,
        s5xx: value.s5xx,
        ...(p95 !== undefined ? { p95 } : {}),
      }
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}

const computeSummary = (rows: UsageRow[]) => {
  if (rows.length === 0) {
    return {
      totalRequests: 0,
      successRate: 0,
      avgLatency: undefined as number | undefined,
    }
  }

  const totals = rows.reduce(
    (acc, row) => {
      acc.total += row.total
      acc.s2xx += row.s2xx
      if (typeof row.p95 === 'number') {
        acc.latencySamples.push(row.p95)
      }
      return acc
    },
    { total: 0, s2xx: 0, latencySamples: [] as number[] },
  )

  return {
    totalRequests: totals.total,
    successRate: totals.total > 0 ? Math.round((totals.s2xx / totals.total) * 100) : 0,
    avgLatency:
      totals.latencySamples.length > 0
        ? Math.round(
            totals.latencySamples.reduce((sum, value) => sum + value, 0) /
              totals.latencySamples.length,
          )
        : undefined,
  }
}

const filterRows = (rows: UsageRow[], range: UsageTimeRange): UsageRow[] => {
  if (range === 'none') return []
  if (rows.length === 0) return []

  const sorted = sortByDate(rows)
  const latestISO = sorted[sorted.length - 1]!.date
  const latestDate = new Date(`${latestISO}T00:00:00Z`)
  const threshold = new Date(latestDate)
  threshold.setUTCDate(latestDate.getUTCDate() - (range - 1))

  return sorted.filter((row) => {
    const rowDate = new Date(`${row.date}T00:00:00Z`)
    return rowDate >= threshold && rowDate <= latestDate
  })
}

export const useUsageData = () => {
  const [timeRange, setTimeRange] = useState<UsageTimeRange>(30)
  const [{ status, error, rawRows }, setState] = useState<UsageState>({
    status: 'loading',
    error: null,
    rawRows: [],
  })

  const loadData = useCallback(async () => {
    setState({ status: 'loading', error: null, rawRows: [] })
    try {
      const module = await import('@/data/usage.json')
      const rows = (module.default ?? []) as UsageRow[]
      setState({
        status: 'ready',
        error: null,
        rawRows: sortByDate(rows),
      })
    } catch (err) {
      console.error('Failed to load usage dataset', err)
      setState({
        status: 'error',
        error: 'Failed to load usage data.',
        rawRows: [],
      })
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const filteredRows = useMemo(() => filterRows(rawRows, timeRange), [rawRows, timeRange])
  const chartData = useMemo(() => aggregateByDate(filteredRows), [filteredRows])
  const summary = useMemo(() => computeSummary(filteredRows), [filteredRows])

  const simulateError = useCallback(() => {
    setState({
      status: 'error',
      error: 'Synthetic error triggered. Retry to reload data.',
      rawRows: [],
    })
  }, [])

  const retry = useCallback(() => {
    void loadData()
  }, [loadData])

  const clearFilter = useCallback(() => {
    setTimeRange('none')
  }, [])

  return {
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
  }
}
