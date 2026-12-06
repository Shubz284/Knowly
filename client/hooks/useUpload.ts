'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/nextjs'

export type DocumentStatus = 'uploading' | 'processing' | 'ready' | 'failed'

export interface UploadedDocument {
  id: string
  filename: string
  sizeLabel: string
  status: DocumentStatus
  progress?: number
  errorMessage?: string
  file?: File
}

interface UploadApiResponse {
  message?: string
  jobId?: string
  error?: string
}

interface JobStatusApiResponse {
  status?: string
  failedReason?: string | null
}

interface DocumentsListResponse {
  documents?: Array<{ filename: string }>
}

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024 // 25 MB
const REQUEST_TIMEOUT_MS = 60_000
const POLL_INTERVAL_MS = 2_500
const MAX_POLL_ATTEMPTS = 120 // ~5 minutes max
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? ''

function formatFileSize(bytes: number): string {
  const mb = bytes / (1024 * 1024)
  if (mb >= 0.1) {
    return `${mb.toFixed(1)} MB`
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function useUpload() {
  const { getToken, isSignedIn } = useAuth()
  const [documents, setDocuments] = useState<UploadedDocument[]>([])
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(true)
  const [validationError, setValidationError] = useState<string | null>(null)
  const idCounterRef = useRef(1)
  const pollTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  )

  const stopPolling = useCallback((docId: string) => {
    const timer = pollTimersRef.current.get(docId)
    if (timer) {
      clearTimeout(timer)
      pollTimersRef.current.delete(docId)
    }
  }, [])

  useEffect(() => {
    const timers = pollTimersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  // Load persisted user documents from Qdrant on mount
  useEffect(() => {
    if (!isSignedIn || !API_BASE_URL) {
      return
    }
    let cancelled = false

    const loadDocuments = async () => {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10_000)

      try {
        const token = await getToken()
        if (!token || cancelled) return

        const res = await fetch(`${API_BASE_URL}/documents`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        if (!res.ok || cancelled) return

        const data = (await res.json()) as DocumentsListResponse
        const list = Array.isArray(data.documents) ? data.documents : []
        if (cancelled) return

        setDocuments((prev) => {
          const existingNames = new Set(prev.map((d) => d.filename))
          const loaded: UploadedDocument[] = list
            .filter((item) => !existingNames.has(item.filename))
            .map((item) => ({
              id: `doc-${idCounterRef.current++}`,
              filename: item.filename,
              sizeLabel: 'Indexed',
              status: 'ready',
            }))
          return [...prev, ...loaded]
        })
      } catch {
        // Ignore initial load error; user can still upload
      } finally {
        clearTimeout(timeoutId)
        if (!cancelled) {
          setIsLoadingDocuments(false)
        }
      }
    }

    void loadDocuments()
    return () => {
      cancelled = true
    }
  }, [getToken, isSignedIn])

  const trackProcessingStatus = useCallback(
    (docId: string, jobId?: string) => {
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === docId
            ? { ...doc, status: 'processing', progress: undefined, errorMessage: undefined }
            : doc
        )
      )

      if (!jobId || !API_BASE_URL) {
        return
      }

      let attempts = 0

      const poll = async () => {
        attempts += 1
        try {
          const token = await getToken()
          const res = await fetch(
            `${API_BASE_URL}/documents/${encodeURIComponent(jobId)}/status`,
            {
              headers: token ? { Authorization: `Bearer ${token}` } : {},
            }
          )
          if (res.ok) {
            const data = (await res.json()) as JobStatusApiResponse
            if (data.status === 'completed') {
              stopPolling(docId)
              setDocuments((prev) =>
                prev.map((doc) =>
                  doc.id === docId ? { ...doc, status: 'ready' } : doc
                )
              )
              return
            }
            if (data.status === 'failed') {
              stopPolling(docId)
              setDocuments((prev) =>
                prev.map((doc) =>
                  doc.id === docId
                    ? {
                        ...doc,
                        status: 'failed',
                        errorMessage: data.failedReason ?? 'Processing failed',
                      }
                    : doc
                )
              )
              return
            }
          }
        } catch {
          // Transient polling error; retry on next tick
        }

        if (attempts >= MAX_POLL_ATTEMPTS) {
          stopPolling(docId)
          setDocuments((prev) =>
            prev.map((doc) =>
              doc.id === docId
                ? {
                    ...doc,
                    status: 'failed',
                    errorMessage: 'Processing timed out',
                  }
                : doc
            )
          )
          return
        }

        const timer = setTimeout(poll, POLL_INTERVAL_MS)
        pollTimersRef.current.set(docId, timer)
      }

      const initialTimer = setTimeout(poll, POLL_INTERVAL_MS)
      pollTimersRef.current.set(docId, initialTimer)
    },
    [getToken, stopPolling]
  )

  const startXhrUpload = useCallback(
    async (docId: string, file: File) => {
      stopPolling(docId)

      if (!API_BASE_URL) {
        setDocuments((prev) =>
          prev.map((doc) =>
            doc.id === docId
              ? {
                  ...doc,
                  status: 'failed',
                  progress: undefined,
                  errorMessage: 'NEXT_PUBLIC_API_URL is not configured',
                }
              : doc
          )
        )
        return
      }

      const token = await getToken()
      if (!token) {
        setDocuments((prev) =>
          prev.map((doc) =>
            doc.id === docId
              ? {
                  ...doc,
                  status: 'failed',
                  progress: undefined,
                  errorMessage: 'Authentication session missing',
                }
              : doc
          )
        )
        return
      }

      const xhr = new XMLHttpRequest()
      xhr.timeout = REQUEST_TIMEOUT_MS

      xhr.upload.onprogress = (event: ProgressEvent<EventTarget>) => {
        if (!event.lengthComputable) return
        const percent = Math.min(100, Math.round((event.loaded / event.total) * 100))
        setDocuments((prev) =>
          prev.map((doc) =>
            doc.id === docId ? { ...doc, progress: percent } : doc
          )
        )
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          let jobId: string | undefined
          try {
            const parsed = JSON.parse(xhr.responseText) as UploadApiResponse
            jobId = parsed.jobId
          } catch {
            // Ignore non-JSON bodies
          }
          trackProcessingStatus(docId, jobId)
        } else {
          let errMsg = `Upload failed (${xhr.status})`
          try {
            const parsed = JSON.parse(xhr.responseText) as UploadApiResponse
            if (parsed.error) errMsg = parsed.error
          } catch {
            // Ignore
          }
          setDocuments((prev) =>
            prev.map((doc) =>
              doc.id === docId
                ? {
                    ...doc,
                    status: 'failed',
                    progress: undefined,
                    errorMessage: errMsg,
                  }
                : doc
            )
          )
        }
      }

      xhr.onerror = () => {
        setDocuments((prev) =>
          prev.map((doc) =>
            doc.id === docId
              ? {
                  ...doc,
                  status: 'failed',
                  progress: undefined,
                  errorMessage: 'Network error during upload',
                }
              : doc
          )
        )
      }

      xhr.ontimeout = () => {
        setDocuments((prev) =>
          prev.map((doc) =>
            doc.id === docId
              ? {
                  ...doc,
                  status: 'failed',
                  progress: undefined,
                  errorMessage: 'Upload timed out after 60s',
                }
              : doc
          )
        )
      }

      const formData = new FormData()
      formData.append('pdf', file)

      xhr.open('POST', `${API_BASE_URL}/upload/pdf`)
      xhr.setRequestHeader('Authorization', `Bearer ${token}`)
      xhr.send(formData)
    },
    [getToken, stopPolling, trackProcessingStatus]
  )

  const uploadFile = useCallback(
    (file: File) => {
      setValidationError(null)

      const isPdf =
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf')

      if (!isPdf) {
        setValidationError('Only PDF files (application/pdf) are supported.')
        return
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setValidationError('File exceeds the 25 MB maximum upload size.')
        return
      }

      const newId = `doc-${idCounterRef.current++}`
      const newDoc: UploadedDocument = {
        id: newId,
        filename: file.name,
        sizeLabel: formatFileSize(file.size),
        status: 'uploading',
        progress: 0,
        file,
      }

      setDocuments((prev) => [newDoc, ...prev])
      void startXhrUpload(newId, file)
    },
    [startXhrUpload]
  )

  const retryUpload = useCallback(
    (docId: string) => {
      const target = documents.find((d) => d.id === docId)
      if (!target || !target.file) return

      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === docId
            ? { ...doc, status: 'uploading', progress: 0, errorMessage: undefined }
            : doc
        )
      )
      void startXhrUpload(docId, target.file)
    },
    [documents, startXhrUpload]
  )

  const deleteDocument = useCallback(
    async (docId: string) => {
      const target = documents.find((d) => d.id === docId)
      stopPolling(docId)
      setDocuments((prev) => prev.filter((doc) => doc.id !== docId))

      if (!target || !API_BASE_URL) return

      try {
        const token = await getToken()
        if (!token) return
        await fetch(
          `${API_BASE_URL}/documents/${encodeURIComponent(target.filename)}`,
          {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          }
        )
      } catch {
        // Ignore network error after optimistic removal
      }
    },
    [documents, getToken, stopPolling]
  )

  const clearDocuments = useCallback(async () => {
    const toDelete = [...documents]
    pollTimersRef.current.forEach((timer) => clearTimeout(timer))
    pollTimersRef.current.clear()
    setDocuments([])
    setValidationError(null)

    if (!API_BASE_URL || toDelete.length === 0) return

    try {
      const token = await getToken()
      if (!token) return
      await Promise.all(
        toDelete.map((doc) =>
          fetch(
            `${API_BASE_URL}/documents/${encodeURIComponent(doc.filename)}`,
            {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            }
          ).catch(() => null)
        )
      )
    } catch {
      // Ignore
    }
  }, [documents, getToken])

  const dismissValidationError = useCallback(() => {
    setValidationError(null)
  }, [])

  return {
    documents,
    isLoadingDocuments: Boolean(isSignedIn && API_BASE_URL) && isLoadingDocuments,
    validationError,
    uploadFile,
    retryUpload,
    deleteDocument,
    clearDocuments,
    dismissValidationError,
  }
}
