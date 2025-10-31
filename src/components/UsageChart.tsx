import { memo } from 'react'
import type { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { UsageChartDatum } from '@/features/usage/hooks/useUsageData'
import type { TooltipProps } from 'recharts'

type UsageChartProps = {
  data: UsageChartDatum[]
  showLatency: boolean
}

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })

const UsageTooltip = ({
  active,
  payload,
  label,
}: TooltipProps<ValueType, NameType>) => {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  return (
    <div className="rounded-md border border-muted/60 bg-surface px-md py-sm text-sm shadow-lg">
      <p className="mb-xs font-medium text-fg">{formatDate(label)}</p>
      <ul className="space-y-xs text-xs text-fg-muted">
        {payload.map((entry) => (
          <li
            key={String(entry.dataKey)}
            className="flex items-center justify-between gap-md"
          >
            <span className="flex items-center gap-xs">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name as string}
            </span>
            <span className="font-medium text-fg">
              {typeof entry.value === 'number' ? entry.value : entry.value ?? '—'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const UsageChart = memo(({ data, showLatency }: UsageChartProps) => {
  return (
    <div className="h-80 w-full rounded-xl border border-muted/60 bg-surface p-lg">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <CartesianGrid stroke="rgba(148, 163, 184, 0.25)" strokeDasharray="4 4" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            stroke="rgba(148, 163, 184, 0.6)"
            fontSize={12}
          />
          <YAxis stroke="rgba(148, 163, 184, 0.6)" fontSize={12} />
          <Tooltip content={<UsageTooltip />} />
          <Legend />
          <Area
            type="monotone"
            dataKey="total"
            name="Total"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.2}
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="s2xx"
            name="2xx"
            stroke="#22c55e"
            fill="#22c55e"
            fillOpacity={0.15}
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="s4xx"
            name="4xx"
            stroke="#f59e0b"
            fill="#f59e0b"
            fillOpacity={0.15}
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="s5xx"
            name="5xx"
            stroke="#ef4444"
            fill="#ef4444"
            fillOpacity={0.15}
            strokeWidth={2}
          />
          {showLatency && (
            <Area
              type="monotone"
              dataKey="p95"
              name="Latency p95"
              stroke="#a855f7"
              fill="#a855f7"
              fillOpacity={0.1}
              strokeWidth={2}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
})

UsageChart.displayName = 'UsageChart'

export default UsageChart
