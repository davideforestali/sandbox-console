import type { UsageRow } from '@/types/models'

type UsageTableProps = {
  rows: UsageRow[]
  showLatency: boolean
}

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

const UsageTable = ({ rows, showLatency }: UsageTableProps) => {
  return (
    <div className="overflow-x-auto rounded-xl border border-muted/60">
      <table className="min-w-full divide-y divide-muted/60 text-sm" data-testid="usage-table-grid">
        <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-fg-muted">
          <tr>
            <th className="px-lg py-sm">Date</th>
            <th className="px-lg py-sm">Key</th>
            <th className="px-lg py-sm">Total</th>
            <th className="px-lg py-sm">2xx</th>
            <th className="px-lg py-sm">4xx</th>
            <th className="px-lg py-sm">5xx</th>
            {showLatency && <th className="px-lg py-sm">p95 (ms)</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-muted/40 bg-surface">
          {rows.map((row) => (
            <tr key={`${row.date}-${row.keyId}`}>
              <td className="px-lg py-md text-fg-muted">{formatDate(row.date)}</td>
              <td className="px-lg py-md font-mono text-xs text-fg">{row.keyId}</td>
              <td className="px-lg py-md text-fg font-medium">{row.total}</td>
              <td className="px-lg py-md text-success">{row.s2xx}</td>
              <td className="px-lg py-md text-warning">{row.s4xx}</td>
              <td className="px-lg py-md text-error">{row.s5xx}</td>
              {showLatency && (
                <td className="px-lg py-md text-fg-muted">{row.p95 ?? '—'}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default UsageTable
