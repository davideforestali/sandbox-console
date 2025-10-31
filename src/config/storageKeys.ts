// Storage keys live in one place to avoid typos and ease future migrations.
export const STORAGE_KEYS = {
  session: 'sandbox.session',
  apiKeys: 'sandbox.keys',
  featureFlags: 'sandbox.flags',
  telemetry: 'sandbox.telemetry',
} as const
