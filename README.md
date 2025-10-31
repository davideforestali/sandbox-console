# Sandbox Console

Developer-facing sandbox console built with Vite + React 18 + TypeScript. It showcases guest auth, API key management, synthetic usage analytics, docs quickstart, and feature-flag controls entirely on the client.

## Deployed Demo

- **URL:** https://sandbox-console-bay.vercel.app
- Guest-friendly: navigating to `/` prompts “Continue as Guest” and no credentials are required.

## Run Locally

```bash
npm install
npm run dev
```

Helpful scripts:

- `npm run build` – Type-check and build to `dist/` (Vite static output).
- `npm run lint` – ESLint (TypeScript aware).
- `npm run test:e2e` – Playwright e2e suite (`npx playwright install` on first run).

Environment variables (`.env`):

- `VITE_APP_NAME` – Optional header override (defaults to *Sandbox Console*).
- `VITE_SEED_KEYS` – Reserved for seeding demo keys (`false` by default).

### Authentication Choice

- Using **Option C – Local mock session** from the PRD. Clicking *Continue as Guest* issues a pseudo-OIDC token with 24 h expiry stored in `sandbox.session`, allowing protected routes to redirect cleanly without third-party auth.

## Tests & CI

- Playwright specs cover guest sign-in, API key lifecycle, usage analytics states, docs snippet copy, and dev panel reset.
- GitHub Actions workflow (`.github/workflows/ci.yml`) runs lint → build → Playwright (Chromium, headless). Enable it by pushing to GitHub with actions turned on.
- Local run tip: `npm run test:e2e -- --project=chromium` executes the same headless suite after running `npx playwright install` once.

## Project Structure

```
src/
  app/          # Router, layout, guards.
  components/   # UI primitives (CopyButton, CodeSnippet, UsageChart shell, Header).
  config/       # Storage key constants.
  data/         # Synthetic analytics JSON.
  features/     # Domain helpers & hooks (api-keys, usage).
  lib/          # Framework-agnostic utilities (storage helpers).
  pages/        # Route views (signin, dashboard, api-keys, usage, docs, dev).
  stores/       # Zustand stores (session, flags, keys, telemetry).
  styles/       # Tailwind entry + tokens.
  types/        # PRD-derived models.
tests/e2e/      # Playwright specs.
```

## Architecture Decisions

- **Routing:** React Router 6 with a single `createBrowserRouter`, wrapped by `SessionGate` to redirect unauthenticated users to `/signin`.
- **State:** Domain-focused Zustand stores. Persistence uses `createJSONStorage` with localStorage fallbacks, plus telemetry counters in `sandbox.telemetry`.
- **Styling:** Tailwind tokens (spacing 4-32px, radii 6/12px, brand palette) deliver dark-friendly UI with minimal CSS.
- **Component approach:** Stayed with Tailwind + lightweight house-made primitives (Button variants, CopyButton, CodeSnippet) so we could keep the bundle tiny, ensure keyboard focus styles, and tweak layouts quickly without pulling in a heavier design system.
- **Feature Flags:** Dev panel enumerates all flags (currently `experimentalLatencyPanel`) and persists toggles. Header badge animates via Framer Motion when the latency flag flips.
- **Testing:** Playwright e2e only (per PRD scope). Hooks/utilities stay deterministic so unit tests can be added later.
- **Performance:** Usage chart is lazy-loaded so the main bundle stays lean (~364 kB gz) while the Recharts chunk loads on demand (~109 kB gz). Header/controls use focus-visible patterns for keyboard access.
- **Charting:** Recharts provided a declarative API and tree-shakable area chart with built-in tooltip/legend components. It let us render stacked series quickly while keeping the dev experience and bundle size under control versus heavier chart suites.

## Synthetic Data & Persistence

- API keys persist in `sandbox.keys` (localStorage). Flows intentionally start empty so reviewers experience create/regenerate/revoke interactions; `VITE_SEED_KEYS` is reserved for future seeders.
- Usage analytics load from `src/data/usage.json` (45 days × two keys). The dataset was generated via a small script checked into git history and exercises empty/error states deterministically.
- Telemetry counters live in `sandbox.telemetry`. The Dev Panel “Reset Demo State” button clears every `sandbox.*` storage namespace and reloads for a pristine walkthrough.

## Feature Breakdown

### API Keys

- Stored in `useKeyStore`, persisted as masked values in `sandbox.keys`.
- Create/regenerate flows reveal the full key once with Copy button feedback; revoke marks entries without deleting history.

### Usage Analytics

- `useUsageData` loads `/data/usage.json`, filters 7/30/90-day slices, aggregates totals, and surfaces summary cards.
- Recharts area chart (lazy-loaded) + table share flag-driven latency series/column; simulated error & empty states showcase resilience.

### Docs & Quickstart

- Curl + Node fetch snippets interpolate the newest active masked key, fall back to `YOUR_API_KEY_HERE`, and include copy controls with inline 401 tip.
- Getting Started list highlights `/toy/ping` behaviour and required `X-API-Key` header.

### Dev Panel & Telemetry

- Lists all feature flags with accessible toggles; telemetry counters track API keys created, usage chart loads, and docs visits.
- “Reset Demo State” clears every `sandbox.*` key (session, flags, keys, telemetry) and reloads to a blank slate.

## Bundle Metrics

| Asset | Size | Gzip |
| --- | --- | --- |
| `dist/assets/index-CNj7zTau.js` | 363.94 kB | 117.51 kB |
| `dist/assets/UsageChart-D-TF1mKN.js` (lazy-loaded) | 393.73 kB | 108.53 kB |
| `dist/assets/index-BfrV51Hc.css` | 15.78 kB | 3.66 kB |

> Pre-split main bundle was ~638 kB gz; lazy-loading Recharts more than halved initial JS delivered.

## Deployment

- `vercel.json` configured for `@vercel/static-build` (output `dist/`).
- Run `npm run build` and push to Vercel; the static output serves guest flows without env secrets.
- `.env.example` documents optional overrides so reviewers can replicate locally.
- GitHub Actions workflow mirrors local steps (lint → build → Playwright). Enable GitHub Actions after pushing to ensure CI parity with Vercel deploys.

## If I Had More Time

- Add unit tests around usage filtering logic and API key persistence reducers.
- Provide light/dark theming toggle and responsive table virtualization.
- Expand telemetry with charts or streaming mock web-socket events.

## AI Assistance Reflection

- AI helped bootstrap layout scaffolding, state wiring, and Playwright scenarios. Manual passes ensured accessibility (focus rings, contrast) and deterministic telemetry logic.
- Time spent: ~9 hours spread across four focused sessions (scaffolding → API keys → usage/docs → polish/deploy).
