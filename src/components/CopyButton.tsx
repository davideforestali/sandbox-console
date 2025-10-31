import { useState } from 'react'
import type { ReactNode } from 'react'
import clsx from 'clsx'

type CopyButtonProps = {
  text: string
  children?: ReactNode
  className?: string
  successLabel?: string
  ['data-testid']?: string
}

const CopyButton = ({
  text,
  children = 'Copy',
  className,
  successLabel = 'Copied!',
  ...rest
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = text
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.focus()
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch (error) {
      console.warn('Clipboard copy failed, prompt manual selection.', error)
      alert('Clipboard copy failed. Select the text manually to copy.')
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={clsx(
        'inline-flex items-center gap-xs rounded-md border border-brand/40 px-md py-xs text-sm text-brand transition hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
        className,
      )}
      {...rest}
    >
      {copied ? successLabel : children}
    </button>
  )
}

export default CopyButton
