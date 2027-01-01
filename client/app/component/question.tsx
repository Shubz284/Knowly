import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface QuestionProps {
  text: string
  disabled: boolean
  onSend: (question: string) => void
}

export function Question({ text, disabled, onSend }: QuestionProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const [feedback, setFeedback] = useState('')
  const editButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 2000)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setFeedback('Copied')
    } catch {
      setFeedback('Copy failed. Select the text to copy it manually.')
    }
  }

  function cancel() {
    setDraft(null)
    requestAnimationFrame(() =>
      editButton.current?.focus({ preventScroll: true }),
    )
  }

  if (draft !== null) {
    function send() {
      const revised = draft?.trim()
      if (!revised || disabled) return
      setDraft(null)
      onSend(revised)
    }

    return (
      <div className="w-full rounded-2xl border border-border bg-card p-3 focus-within:border-ring">
        <textarea
          aria-label="Edit question"
          autoFocus
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Escape') cancel()
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              send()
            }
          }}
          className="block w-full resize-none bg-transparent p-1 max-h-48 outline-none"
        />
        <div className="flex justify-end gap-2 mt-2">
          <Button type="button" variant="ghost" onClick={cancel}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={disabled || !draft.trim()}
            onClick={send}
          >
            Send as new
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="max-w-[85%] sm:max-w-[75%] rounded-xl px-4 py-3 bg-[#e4f9bd] text-[#172309] text-base font-[550] tracking-normal dark:bg-accent dark:text-accent-foreground dark:text-[15.5px] dark:font-normal dark:tracking-[inherit] leading-[1.5] whitespace-pre-wrap">
        {text}
      </div>
      <div className="flex items-center mt-1 text-muted-foreground">
        <span role="status" className="text-xs mr-1">
          {feedback}
        </span>
        <Button
          type="button"
          ref={editButton}
          variant="ghost"
          size="icon"
          className="size-10 sm:size-8"
          aria-label="Edit question"
          title="Edit question"
          onClick={() => setDraft(text)}
        >
          <Pencil aria-hidden />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 sm:size-8"
          aria-label="Copy question"
          title="Copy question"
          onClick={copy}
        >
          {feedback === 'Copied' ? <Check aria-hidden /> : <Copy aria-hidden />}
        </Button>
      </div>
    </>
  )
}
