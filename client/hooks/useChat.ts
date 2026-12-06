'use client'

import { useCallback, useRef, useState } from 'react'
import { useAuth } from '@clerk/nextjs'

export interface SourceCitation {
  source: string
  pageNumber: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: SourceCitation[]
}

export interface ChatError {
  message: string
  failedQuestion: string
}

interface SseEventPayload {
  type?: 'token' | 'sources' | 'done' | 'error'
  text?: string
  sources?: SourceCitation[]
  error?: string
}

const REQUEST_TIMEOUT_MS = 60_000
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? ''

function deduplicateSources(sources: SourceCitation[]): SourceCitation[] {
  return sources.filter(
    (item, index, arr) =>
      arr.findIndex(
        (other) =>
          other.source === item.source && other.pageNumber === item.pageNumber
      ) === index
  )
}

export function useChat() {
  const { getToken } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isThinking, setIsThinking] = useState(false)
  const [error, setError] = useState<ChatError | null>(null)
  const idCounterRef = useRef(1)

  const executeQuery = useCallback(
    async (question: string, appendUserMessage: boolean) => {
      const trimmed = question.trim()
      if (!trimmed || isThinking) return

      setError(null)

      if (appendUserMessage) {
        const userMsg: ChatMessage = {
          id: `user-${idCounterRef.current++}`,
          role: 'user',
          content: trimmed,
        }
        setMessages((prev) => [...prev, userMsg])
      }

      if (!API_BASE_URL) {
        setError({
          message: 'NEXT_PUBLIC_API_URL is not configured.',
          failedQuestion: trimmed,
        })
        return
      }

      const token = await getToken()
      if (!token) {
        setError({
          message: 'Please sign in to ask questions.',
          failedQuestion: trimmed,
        })
        return
      }

      setIsThinking(true)
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

      const assistantId = `assistant-${idCounterRef.current++}`
      let assistantCreated = false

      try {
        const res = await fetch(
          `${API_BASE_URL}/chat?message=${encodeURIComponent(trimmed)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          }
        )

        if (!res.ok) {
          let serverMessage = `Request failed (${res.status})`
          try {
            const errBody = (await res.json()) as { error?: string }
            if (errBody.error) serverMessage = errBody.error
          } catch {
            // Ignore non-JSON error bodies
          }
          throw new Error(serverMessage)
        }

        if (!res.body) {
          throw new Error('Streaming response body unavailable.')
        }

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n\n')
          buffer = lines.pop() ?? ''

          for (const block of lines) {
            const dataLine = block
              .split('\n')
              .find((l) => l.startsWith('data: '))
            if (!dataLine) continue

            const rawJson = dataLine.slice(6).trim()
            if (!rawJson) continue

            const payload = JSON.parse(rawJson) as SseEventPayload

            if (payload.type === 'token' && payload.text) {
              const tokenText = payload.text
              if (!assistantCreated) {
                assistantCreated = true
                setIsThinking(false)
                setMessages((prev) => [
                  ...prev,
                  { id: assistantId, role: 'assistant', content: tokenText },
                ])
              } else {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId
                      ? { ...msg, content: msg.content + tokenText }
                      : msg
                  )
                )
              }
            } else if (payload.type === 'sources') {
              const rawSources = Array.isArray(payload.sources)
                ? payload.sources
                : []
              const uniqueSources = deduplicateSources(rawSources)
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId
                    ? { ...msg, sources: uniqueSources }
                    : msg
                )
              )
            } else if (payload.type === 'error') {
              throw new Error(
                payload.error ?? 'Unable to generate a response.'
              )
            }
          }
        }
      } catch (err: unknown) {
        const isTimeout =
          err instanceof DOMException && err.name === 'AbortError'
        const message = isTimeout
          ? 'Request timed out after 60s. Please try again.'
          : err instanceof Error
            ? err.message
            : 'Unable to reach the server.'

        setError({
          message,
          failedQuestion: trimmed,
        })
      } finally {
        clearTimeout(timeoutId)
        setIsThinking(false)
      }
    },
    [getToken, isThinking]
  )

  const sendMessage = useCallback(
    (question: string) => executeQuery(question, true),
    [executeQuery]
  )

  const retryLastMessage = useCallback(() => {
    if (!error) return
    void executeQuery(error.failedQuestion, false)
  }, [error, executeQuery])

  const clearChat = useCallback(() => {
    setMessages([])
    setError(null)
    setIsThinking(false)
  }, [])

  return {
    messages,
    isThinking,
    error,
    sendMessage,
    retryLastMessage,
    clearChat,
  }
}
