import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import clsx from 'clsx'
import CopyButton from '@/components/CopyButton'
import { useKeyStore } from '@/stores/keyStore'
import type { ApiKey } from '@/types/models'
import type { ApiKeyWithSecret } from '@/features/api-keys/types'

const formatDate = (iso: string | undefined) => {
  if (!iso) return '—'
  const value = new Date(iso)
  return value.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const statusClasses: Record<ApiKey['status'], string> = {
  active: 'bg-success/20 text-success',
  rotated: 'bg-warning/20 text-warning',
  revoked: 'bg-error/20 text-error',
}

const ApiKeysPage = () => {
  const [isCreateOpen, setCreateOpen] = useState(false)
  const [labelInput, setLabelInput] = useState('')
  const [reveal, setReveal] = useState<ApiKeyWithSecret | null>(null)

  const keys = useKeyStore((state) => state.keys)
  const createKey = useKeyStore((state) => state.createKey)
  const regenerateKey = useKeyStore((state) => state.regenerateKey)
  const revokeKey = useKeyStore((state) => state.revokeKey)

  const activeKeys = useMemo(
    () => keys.filter((key) => key.status === 'active').length,
    [keys],
  )

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = createKey({ label: labelInput.trim() || undefined })
    setReveal(result)
    setLabelInput('')
    setCreateOpen(false)
  }

  const handleRegenerate = (id: string) => {
    const result = regenerateKey(id)
    if (result) {
      setReveal(result)
    }
  }

  const handleRevoke = (id: string) => {
    const target = keys.find((key) => key.id === id)
    if (!target || target.status !== 'active') return
    const confirmed = window.confirm(
      `Revoke “${target.label || 'Untitled key'}”? This cannot be undone.`,
    )
    if (!confirmed) return
    revokeKey(id)
  }

  const closeReveal = () => setReveal(null)

  return (
    <section className="space-y-xl" data-testid="api-keys-page">
      <header className="space-y-sm">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <div>
            <h2 className="text-lg font-semibold text-fg">API Keys</h2>
            <p className="text-sm text-fg-muted">
              Create and manage sandbox credentials. Full values are revealed once, so
              copy them immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="rounded-lg bg-brand px-lg py-sm text-sm font-medium text-brand-foreground transition hover:opacity-90 focus-visible:outline focus-visible:outline-brand"
            data-testid="create-key-button"
          >
            Create Key
          </button>
        </div>
        <p className="text-xs text-fg-muted">
          {activeKeys} active key{activeKeys === 1 ? '' : 's'} stored locally in
          `sandbox.keys`.
        </p>
      </header>

      {keys.length === 0 ? (
        <div className="rounded-xl border border-dashed border-muted/60 bg-surface p-xl text-center text-sm text-fg-muted">
          No keys yet. Create your first key to get started.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-muted/60">
          <table className="min-w-full divide-y divide-muted/60 text-sm">
            <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-fg-muted">
              <tr>
                <th className="px-lg py-sm">Label</th>
                <th className="px-lg py-sm">Created</th>
                <th className="px-lg py-sm">Last used</th>
                <th className="px-lg py-sm">Status</th>
                <th className="px-lg py-sm">Key</th>
                <th className="px-lg py-sm text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-muted/40 bg-surface">
              {keys.map((key) => (
                <tr key={key.id} data-testid="api-key-row">
                  <td className="px-lg py-md font-medium text-fg">
                    {key.label || 'Untitled key'}
                  </td>
                  <td className="px-lg py-md text-fg-muted">{formatDate(key.createdAt)}</td>
                  <td className="px-lg py-md text-fg-muted">
                    {formatDate(key.lastUsedAt)}
                  </td>
                  <td className="px-lg py-md">
                    <span
                      className={clsx(
                        'inline-flex rounded-full px-sm py-xs text-xs font-medium',
                        statusClasses[key.status],
                      )}
                    >
                      {key.status}
                    </span>
                  </td>
                  <td className="px-lg py-md font-mono text-xs text-fg-muted">
                    {key.masked}
                  </td>
                  <td className="px-lg py-md">
                    <div className="flex justify-end gap-sm">
                      <CopyButton
                        text={key.masked}
                        className="text-xs"
                        data-testid={`copy-${key.id}`}
                      >
                        Copy masked
                      </CopyButton>
                      <button
                        type="button"
                        className="rounded-md px-md py-xs text-xs text-brand underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-brand"
                        onClick={() => handleRegenerate(key.id)}
                        disabled={key.status !== 'active'}
                        data-testid={`regenerate-${key.id}`}
                      >
                        Regenerate
                      </button>
                      <button
                        type="button"
                        className="rounded-md px-md py-xs text-xs text-error underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-error"
                        onClick={() => handleRevoke(key.id)}
                        disabled={key.status !== 'active'}
                        data-testid={`revoke-${key.id}`}
                      >
                        Revoke
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isCreateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-40 flex items-center justify-center bg-bg/80 px-md"
        >
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md space-y-lg rounded-xl bg-surface p-xl shadow-2xl"
            data-testid="create-key-dialog"
          >
            <header className="space-y-sm">
              <h3 className="text-lg font-semibold text-fg">Create API Key</h3>
              <p className="text-sm text-fg-muted">
                Labels are optional and help you remember where a key is used.
              </p>
            </header>
            <label className="block space-y-xs text-sm text-fg">
              <span>Label</span>
              <input
                value={labelInput}
                onChange={(event) => setLabelInput(event.target.value)}
                placeholder="Production deploy"
                className="w-full rounded-md border border-muted/60 bg-surface px-md py-sm text-sm text-fg focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40"
                data-testid="create-key-label"
              />
            </label>
            <div className="flex justify-end gap-sm">
              <button
                type="button"
                onClick={() => {
                  setCreateOpen(false)
                  setLabelInput('')
                }}
                className="rounded-md px-md py-xs text-sm text-fg-muted hover:text-fg focus-visible:outline focus-visible:outline-brand"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-brand px-lg py-xs text-sm font-medium text-brand-foreground transition hover:opacity-90 focus-visible:outline focus-visible:outline-brand"
                data-testid="submit-create-key"
              >
                Create key
              </button>
            </div>
          </form>
        </div>
      )}

      {reveal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-bg/80 px-md"
          data-testid="reveal-dialog"
        >
          <div className="w-full max-w-lg space-y-lg rounded-xl bg-surface p-xl shadow-2xl">
            <header className="space-y-sm">
              <h3 className="text-lg font-semibold text-fg">Copy your new key</h3>
              <p className="text-sm text-warning">
                This value is shown once. Store it securely before closing.
              </p>
            </header>
            <div className="rounded-lg border border-muted/60 bg-bg/60 px-lg py-md font-mono text-sm text-fg">
              <span data-testid="key-secret">{reveal.secret}</span>
            </div>
            <CopyButton
              text={reveal.secret}
              className="w-full justify-center"
              data-testid="copy-secret"
            >
              Copy secret
            </CopyButton>
            <button
              type="button"
              onClick={closeReveal}
              className="w-full rounded-md border border-muted/60 px-lg py-sm text-sm text-fg transition hover:bg-muted/40 focus-visible:outline focus-visible:outline-brand"
              data-testid="close-reveal"
            >
              I stored it safely
            </button>
          </div>
        </div>
      )}

      {!isCreateOpen && reveal === null && (
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="hidden"
          aria-hidden="true"
        >
          hidden focus trap helper
        </button>
      )}
    </section>
  )
}

export default ApiKeysPage
