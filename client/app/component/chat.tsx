'use client'

import { useState } from 'react'
import {
  AlertCircle,
  FileText,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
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
  onSendMessage: (question: string) => void
  onRetry: () => void
  onClearChat: () => void
}

export default function ChatComponent({
  messages,
  isThinking,
  error,
  hasDocuments,
  onSendMessage,
  onRetry,
  onClearChat,
}: ChatComponentProps) {
  const [inputValue, setInputValue] = useState('')

  const handleSubmit = () => {
    const trimmed = inputValue.trim()
    if (!trimmed || isThinking) return
    onSendMessage(trimmed)
    setInputValue('')
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmit()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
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
      <div className="px-4 sm:px-6 py-3 border-b border-border flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare
            className="size-[18px] text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h2 className="text-[17px] font-medium text-foreground">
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
            <Trash2 className="size-[16px]" strokeWidth={1.5} aria-hidden="true" />
            <span>Clear chat</span>
          </Button>
        )}
      </div>

      {/* Scrollable Message List */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        {messages.length === 0 && !isThinking && !error ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-12">
            <div className="size-11 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground mb-4">
              <FileText className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h3 className="text-[20px] font-medium text-foreground mb-1.5">
              No messages yet
            </h3>
            <p className="text-[14px] text-muted-foreground mb-6">
              {hasDocuments
                ? 'Ask a question about your uploaded PDFs. Answers include page citations.'
                : 'Upload a PDF document on the left to start asking questions.'}
            </p>

            {hasDocuments && (
              <div className="w-full space-y-2">
                {SUGGESTED_QUESTIONS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(prompt)}
                    className="w-full min-h-11 text-left px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-secondary text-[14px] text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <span className="text-[12px] text-muted-foreground mb-1.5 px-1">
                  {msg.role === 'user' ? 'You' : 'Assistant'}
                </span>

                {msg.role === 'user' ? (
                  <div className="max-w-[85%] sm:max-w-[75%] rounded-xl px-4 py-3 bg-accent text-accent-foreground text-[15.5px] leading-[1.5] whitespace-pre-wrap">
                    {msg.content}
                  </div>
                ) : (
                  <div className="w-full rounded-xl border border-border bg-card p-4 sm:p-5 space-y-3">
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
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary border border-border font-mono text-[12px] tabular-nums text-foreground"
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
            ))}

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
                  <p className="text-[14px] text-foreground">{error.message}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onRetry}
                  className="min-h-11 px-3 text-[13.5px] shrink-0 gap-1.5 rounded-lg"
                >
                  <RotateCcw className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>Retry</span>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Fixed Bottom Input Bar */}
      <div className="border-t border-border bg-background px-4 sm:px-6 py-3 shrink-0">
        <form
          onSubmit={handleFormSubmit}
          className="max-w-3xl mx-auto flex items-end gap-2"
        >
          <label htmlFor="chat-question-input" className="sr-only">
            Ask a question about your uploaded PDFs
          </label>
          <textarea
            id="chat-question-input"
            rows={1}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your PDFs (Enter to send, Shift+Enter for new line)"
            disabled={isThinking}
            className="min-h-11 max-h-32 flex-1 resize-none rounded-lg border border-input bg-card px-3.5 py-2.5 text-[15.5px] leading-[1.4] text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50"
          />
          <Button
            type="submit"
            disabled={!inputValue.trim() || isThinking}
            aria-label="Send question"
            className="h-11 min-w-11 px-4 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 gap-2 text-[14px] font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 shrink-0"
          >
            <Send className="size-[16px]" strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </div>
    </section>
  )
}
