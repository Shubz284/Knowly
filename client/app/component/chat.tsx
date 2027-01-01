'use client'

import { KnowlyLogo } from './knowly-logo'
import { Question } from './question'
import { useLayoutEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  FileText,
  Loader2,
  MessageSquare,
  RotateCcw,
  ArrowUp,
  Paperclip,
  Upload,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ChatError, ChatMessage } from '@/hooks/useChat'

const SUGGESTED_QUESTIONS = [
  'Summarize this document',
  'What are the key points covered?',
]

interface ChatComponentProps {
  messages: ChatMessage[]
  isThinking: boolean
  error: ChatError | null
  hasDocuments: boolean
  pending: boolean
  onPick: () => void
  onSendMessage: (question: string) => void
  onRetry: () => void
  onClearChat: () => void
}

export default function ChatComponent({
  messages,
  isThinking,
  error,
  hasDocuments,
  pending,
  onPick,
  onSendMessage,
  onRetry,
  onClearChat,
}: ChatComponentProps) {
  const [inputValue, setInputValue] = useState('')

  const latestTurn = useRef<HTMLDivElement>(null)
  const latestIndex = Math.max(
    0,
    messages.findLastIndex((message) => message.role === 'user'),
  )
  const questionId = messages[latestIndex]?.id

  // Reserve room for the new answer and scroll only once per question.
  useLayoutEffect(() => {
    if (questionId)
      latestTurn.current?.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      })
  }, [questionId])

  const renderMessage = (msg: ChatMessage) => (
    <div
      key={msg.id}
      className={`flex flex-col ${
        msg.role === 'user' ? 'items-end' : 'items-start'
      }`}
    >
      <span className="text-[12px] text-muted-foreground mb-1.5 px-1">
        {msg.role === 'user' ? (
          'You'
        ) : (
          <span className="flex items-center gap-2 text-foreground font-medium text-sm">
            <KnowlyLogo className="size-5 text-[var(--signal)]" />
            Knowly
          </span>
        )}
      </span>

      {msg.role === 'user' ? (
        <Question
          text={msg.content}
          disabled={isThinking || !hasDocuments}
          onSend={onSendMessage}
        />
      ) : (
        <div className="w-full space-y-3">
          <p className="text-[15.5px] leading-[1.6] text-foreground whitespace-pre-wrap">
            {msg.content}
          </p>

          {msg.sources && msg.sources.length > 0 && (
            <div
              className="pt-3 border-t border-border/70 flex flex-wrap items-center gap-2"
              aria-label="Source citations"
            >
              <span className="text-[12px] text-muted-foreground mr-1">
                Sources
              </span>
              {msg.sources.map((src, idx) => (
                <span
                  key={`${src.source}-${src.pageNumber}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 max-w-full rounded-md bg-accent border border-border text-[12px] tabular-nums text-foreground"
                >
                  <FileText
                    className="size-3.5 text-muted-foreground shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>
                    {src.source} · p. {src.pageNumber}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )

  const handleSubmit = () => {
    const trimmed = inputValue.trim()
    if (!trimmed || isThinking || !hasDocuments) return
    onSendMessage(trimmed)
    setInputValue('')
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmit()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <section
      aria-label="Document chat"
      className="flex-1 flex flex-col min-h-0 bg-background"
    >
      {/* Chat Toolbar */}
      <div className="px-4 sm:px-6 h-13 border-b border-border flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare
            className="size-[18px] text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h2 className="text-[15px] font-medium text-foreground">
            Conversation
          </h2>
        </div>

        {messages.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            onClick={onClearChat}
            className="h-11 px-3 text-[13.5px] text-muted-foreground hover:text-foreground gap-1.5 rounded-lg"
          >
            <Trash2
              className="size-[16px]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>Clear chat</span>
          </Button>
        )}
      </div>

      {/* Scrollable Message List */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        {messages.length === 0 && !isThinking && !error ? (
          <div className="welcome">
            <svg
              className="papers"
              aria-hidden
              viewBox="0 0 154 120"
              fill="none"
              strokeWidth="1.5"
            >
              <g transform="rotate(-15 64 65)">
                <rect
                  x="23"
                  y="14"
                  width="78"
                  height="94"
                  rx="8"
                  fill="var(--lime)"
                  stroke="#98c441"
                />
                <path
                  d="M34 33h44M34 41h27M34 49h55"
                  stroke="#608616"
                  strokeLinecap="round"
                />
              </g>
              <g transform="rotate(10 93 62)">
                <rect
                  x="54"
                  y="14"
                  width="78"
                  height="96"
                  rx="8"
                  fill="var(--paper)"
                  stroke="var(--rule)"
                />
                <path
                  d="M68 34h29"
                  stroke="var(--ink)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path d="M65 64h46" stroke="var(--lime)" strokeWidth="10" />
                <path
                  d="M67 46h52M67 55h47M67 75h52M67 84h32"
                  stroke="var(--sub)"
                  strokeLinecap="round"
                />
                <path d="M68 64h39" stroke="#34470d" />
                <path
                  d="M111 14v15a5 5 0 0 0 10 0V12a7 7 0 0 0-14 0v2"
                  stroke="var(--sub)"
                  strokeWidth="2.5"
                />
              </g>
            </svg>
            <h3>
              {hasDocuments ? (
                <>
                  Ask your <em>PDFs.</em>
                </>
              ) : pending ? (
                <>
                  Preparing your <em>PDFs.</em>
                </>
              ) : (
                <>
                  Start with a <em>PDF.</em>
                </>
              )}
            </h3>
            <p className="text-[15px] text-muted-foreground max-w-sm text-balance">
              {hasDocuments
                ? 'Ask a question or choose a starting point below.'
                : pending
                  ? 'You can ask questions once a document is ready.'
                  : 'Upload a document to get answers with page references you can check.'}
            </p>
            {!hasDocuments && !pending && (
              <Button className="h-11 px-5" onClick={onPick}>
                <Upload /> Upload a PDF
              </Button>
            )}
            {pending && !hasDocuments && (
              <Loader2 className="animate-spin" aria-label="Loading" />
            )}
            {hasDocuments && (
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_QUESTIONS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(prompt)}
                    className="min-h-11 text-left px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-secondary text-[14px] text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-3xl mx-auto h-full">
            {latestIndex > 0 && (
              <div className="space-y-6 pb-6">
                {messages.slice(0, latestIndex).map(renderMessage)}
              </div>
            )}
            <div
              ref={latestTurn}
              className="min-h-full space-y-6 scroll-mt-6 pb-6"
            >
              {messages.slice(latestIndex).map(renderMessage)}
              {/* Assistant Thinking State */}
              {isThinking && (
                <div
                  className="flex flex-col items-start"
                  role="status"
                  aria-live="polite"
                >
                  <span className="text-[12px] text-muted-foreground mb-1.5 px-1">
                    Assistant
                  </span>
                  <div className="rounded-xl border border-border bg-card px-4 py-3 flex items-center gap-2.5">
                    <Loader2
                      className="size-[16px] animate-spin text-muted-foreground"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span className="text-[14px] text-foreground">
                      Searching documents...
                    </span>
                  </div>
                </div>
              )}

              {/* Inline Chat Error State */}
              {error && !isThinking && (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertCircle
                      className="size-[18px] text-destructive shrink-0 mt-0.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <p className="text-[14px] text-foreground">
                      {error.message}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onRetry}
                    className="min-h-11 px-3 text-[13.5px] shrink-0 gap-1.5 rounded-lg"
                  >
                    <RotateCcw
                      className="size-3.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>Retry</span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Fixed Bottom Input Bar */}
      <div className="bg-background px-4 sm:px-6 pb-5 sm:pb-8 pt-2 shrink-0">
        <form
          onSubmit={handleFormSubmit}
          className="max-w-3xl mx-auto flex items-end gap-2"
        >
          <Button
            type="button"
            variant="ghost"
            className="size-11 text-muted-foreground"
            aria-label="Attach PDF"
            onClick={onPick}
          >
            <Paperclip />
          </Button>
          <label htmlFor="chat-question-input" className="sr-only">
            Ask a question about your uploaded PDFs
          </label>
          <textarea
            id="chat-question-input"
            rows={1}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              hasDocuments
                ? 'Ask about your PDFs…'
                : pending
                  ? 'Preparing documents…'
                  : 'Upload a PDF to begin'
            }
            disabled={isThinking || !hasDocuments}
            className="min-h-11 max-h-32 min-w-0 flex-1 resize-none py-2.5 text-base placeholder:text-muted-foreground outline-none"
          />
          <Button
            type="submit"
            disabled={!inputValue.trim() || isThinking || !hasDocuments}
            aria-label="Send question"
            className="size-11 rounded-xl"
          >
            <ArrowUp className="size-5" aria-hidden />
          </Button>
        </form>
      </div>
    </section>
  )
}
