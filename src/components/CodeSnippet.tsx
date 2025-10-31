import clsx from 'clsx'
import CopyButton from './CopyButton'

type CodeSnippetProps = {
  title: string
  language: 'bash' | 'javascript'
  code: string
  tip?: string
  className?: string
  ['data-testid']?: string
}

const CodeSnippet = ({
  title,
  language,
  code,
  tip,
  className,
  ...rest
}: CodeSnippetProps) => {
  return (
    <article
      className={clsx(
        'flex h-full flex-col rounded-xl border border-muted/60 bg-surface shadow-sm',
        className,
      )}
      {...rest}
    >
      <header className="flex items-center justify-between border-b border-muted/60 px-lg py-sm">
        <div>
          <p className="text-sm font-semibold text-fg">{title}</p>
          <p className="text-xs uppercase text-fg-muted">{language}</p>
        </div>
        <CopyButton
          text={code}
          className="text-xs"
          data-testid={`${language}-copy`}
        >
          Copy
        </CopyButton>
      </header>
      <pre className="flex-1 overflow-x-auto px-lg py-md text-xs text-fg">
        <code className={clsx(language === 'bash' ? 'language-bash' : 'language-javascript')}>
          {/* String stays as-is so developers can copy paste without extra formatting. */}
          {code}
        </code>
      </pre>
      {tip && (
        <footer className="border-t border-warning/40 bg-warning/10 px-lg py-sm text-xs text-warning">
          {tip}
        </footer>
      )}
    </article>
  )
}

export default CodeSnippet
