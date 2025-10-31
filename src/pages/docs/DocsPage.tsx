import { useEffect } from 'react'
import CodeSnippet from '@/components/CodeSnippet'
import { useKeyStore } from '@/stores/keyStore'
import { useTelemetryStore } from '@/stores/telemetryStore'

const DocsPage = () => {
  const keys = useKeyStore((state) => state.keys)
  const latestKey = keys.find((key) => key.status === 'active')
  const maskedKey = latestKey?.masked ?? 'YOUR_API_KEY_HERE'
  const incrementTelemetry = useTelemetryStore((state) => state.increment)

  const curlSnippet = `curl --request GET \\
  --url https://sandbox.example.com/toy/ping \\
  --header "X-API-Key: ${maskedKey}"`

  const nodeSnippet = `import fetch from 'node-fetch'

async function pingSandbox() {
  const response = await fetch('https://sandbox.example.com/toy/ping', {
    method: 'GET',
    headers: {
      'X-API-Key': '${maskedKey}',
    },
  })

  if (!response.ok) {
    throw new Error(
      'Request failed. Ensure the X-API-Key header matches the key shown in Sandbox Console.',
    )
  }

  const body = await response.json()
  console.log(body)
}

pingSandbox().catch((error) => {
  console.error(error)
})`

  const tip = '⚠️ 401 Unauthorized – check the X-API-Key header name and avoid trailing spaces.'

  useEffect(() => {
    incrementTelemetry('docsVisits')
  }, [incrementTelemetry])

  return (
    <section className="space-y-xl" data-testid="docs-page">
      <header className="space-y-sm">
        <h2 className="text-lg font-semibold text-fg">Docs & Quickstart</h2>
        <p className="text-sm text-fg-muted">
          Use the sandbox endpoint <span className="font-mono text-xs">/toy/ping</span>{' '}
          to verify connectivity. All requests require an <span className="font-mono text-xs">X-API-Key</span>{' '}
          header with the key visible on the API Keys page. These snippets are safe to copy and run locally.
        </p>
      </header>

      <div className="grid gap-lg lg:grid-cols-2">
        <CodeSnippet
          title="Getting started with curl"
          language="bash"
          code={curlSnippet}
          tip={tip}
          data-testid="curl-snippet"
        />
        <CodeSnippet
          title="Node (fetch) example"
          language="javascript"
          code={nodeSnippet}
          tip={tip}
          data-testid="node-snippet"
        />
      </div>

      <section className="space-y-md rounded-xl border border-muted/60 bg-surface p-xl text-sm text-fg">
        <h3 className="text-base font-semibold text-fg">Request flow</h3>
        <ol className="list-decimal space-y-sm pl-6 text-sm text-fg-muted">
          <li>Generate a sandbox API key or use the masked value shown above.</li>
          <li>Send a GET request to <span className="font-mono text-xs">https://sandbox.example.com/toy/ping</span>.</li>
          <li>Include <span className="font-mono text-xs">X-API-Key</span> header. Missing or misspelled headers return 401 with diagnostic copy.</li>
          <li>Expect JSON payload <span className="font-mono text-xs">{ '{ "ok": true }' }</span> when the header is valid.</li>
        </ol>
      </section>
    </section>
  )
}

export default DocsPage
