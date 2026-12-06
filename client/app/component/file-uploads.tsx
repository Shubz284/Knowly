'use client'

import { useRef, useState } from 'react'
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { UploadedDocument } from '@/hooks/useUpload'

interface FileUploadComponentProps {
  documents: UploadedDocument[]
  isLoadingDocuments?: boolean
  validationError: string | null
  onDismissError: () => void
  onUploadFile: (file: File) => void
  onRetryUpload: (docId: string) => void
  onDeleteDocument: (docId: string) => void
  onClearAll: () => void
}

export default function FileUploadComponent({
  documents,
  isLoadingDocuments = false,
  validationError,
  onDismissError,
  onUploadFile,
  onRetryUpload,
  onDeleteDocument,
  onClearAll,
}: FileUploadComponentProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onUploadFile(file)
    }
    e.target.value = ''
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      onUploadFile(file)
    }
  }

  return (
    <aside
      aria-label="Documents"
      className="w-full lg:w-80 xl:w-96 shrink-0 bg-sidebar border-b lg:border-b-0 lg:border-r border-border flex flex-col lg:h-full"
    >
      {/* Mobile collapsible header */}
      <div className="flex items-center justify-between px-4 py-2 lg:px-5 lg:py-4 border-b border-border">
        <button
          type="button"
          onClick={() => setIsCollapsed((prev) => !prev)}
          aria-expanded={!isCollapsed}
          aria-controls="documents-panel-body"
          className="lg:pointer-events-none flex items-center justify-between w-full min-h-11 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
        >
          <div className="flex items-center gap-2">
            <h2 className="text-[17px] font-medium text-foreground">
              Documents
            </h2>
            <span className="font-mono text-[12px] tabular-nums text-muted-foreground bg-muted px-2 py-0.5 rounded">
              {documents.length}
            </span>
          </div>
          <span className="lg:hidden text-muted-foreground p-2">
            {isCollapsed ? (
              <ChevronDown className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <ChevronUp className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
            )}
          </span>
        </button>
      </div>

      {/* Panel body */}
      <div
        id="documents-panel-body"
        className={`${isCollapsed ? 'hidden lg:flex' : 'flex'} flex-col flex-1 min-h-0 p-4 lg:p-5 gap-4 overflow-y-auto`}
      >
        {/* Drag and Drop Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-xl border border-dashed p-5 flex flex-col items-center text-center gap-3 transition-colors ${
            isDragging
              ? 'border-primary bg-secondary'
              : 'border-border bg-card'
          }`}
        >
          <div className="size-10 rounded-lg bg-secondary flex items-center justify-center text-foreground">
            <Upload className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <p className="text-[14px] font-medium text-foreground">
              Drop a PDF here
            </p>
            <p className="text-[13px] text-muted-foreground">
              PDF only, up to 25 MB
            </p>
          </div>

          <input
            ref={fileInputRef}
            id="pdf-file-input"
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
            className="sr-only"
          />

          <Button
            type="button"
            variant="default"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-11 px-4 text-[14px] font-medium rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Select PDF
          </Button>
        </div>

        {/* Upload Validation Error Banner */}
        {validationError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 flex items-start gap-2.5"
          >
            <AlertCircle
              className="size-[18px] text-destructive shrink-0 mt-0.5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="flex-1 text-[13.5px] text-foreground">
              {validationError}
            </div>
            <button
              type="button"
              onClick={onDismissError}
              aria-label="Dismiss upload error"
              className="text-[12px] text-muted-foreground hover:text-foreground min-h-8 px-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Document List Header */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-[13.5px] font-medium text-muted-foreground">
            Uploaded files
          </span>
          {documents.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-[12px] text-muted-foreground hover:text-foreground min-h-8 px-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Document List, Loading Skeleton, or Empty State */}
        {isLoadingDocuments && documents.length === 0 ? (
          <div className="space-y-2" aria-label="Loading documents" role="status">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-card p-3 space-y-2.5 animate-pulse"
              >
                <div className="flex items-center gap-2.5">
                  <div className="size-4 rounded bg-muted shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-3/4 rounded bg-muted" />
                    <div className="h-3 w-1/3 rounded bg-muted" />
                  </div>
                </div>
                <div className="h-3 w-16 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-6 text-center space-y-1.5">
            <FileText
              className="size-[18px] text-muted-foreground mx-auto mb-2"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <p className="text-[14px] font-medium text-foreground">
              No documents yet
            </p>
            <p className="text-[13px] text-muted-foreground">
              Upload a PDF to start asking grounded questions
            </p>
          </div>
        ) : (
          <ul className="space-y-2" aria-label="Uploaded PDF list">
            {documents.map((doc) => (
              <li
                key={doc.id}
                className="rounded-xl border border-border bg-card p-3 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <FileText
                      className="size-[18px] text-muted-foreground shrink-0 mt-0.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p
                        className="text-[14px] font-medium text-foreground truncate"
                        title={doc.filename}
                      >
                        {doc.filename}
                      </p>
                      <div className="flex items-center gap-2 text-[12px] text-muted-foreground tabular-nums mt-0.5">
                        <span>{doc.sizeLabel}</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => onDeleteDocument(doc.id)}
                    aria-label={`Delete ${doc.filename}`}
                    className="h-11 w-11 p-0 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Trash2 className="size-[16px]" strokeWidth={1.5} aria-hidden="true" />
                  </Button>
                </div>

                {/* Status Row */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/60">
                  {doc.status === 'ready' && (
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2 rounded-full bg-[var(--success)] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-[12px] text-foreground font-medium">
                        Ready
                      </span>
                    </div>
                  )}

                  {doc.status === 'processing' && (
                    <div className="flex items-center gap-2">
                      <Loader2
                        className="size-3.5 animate-spin text-muted-foreground shrink-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span className="text-[12px] text-foreground font-medium">
                        Processing
                      </span>
                    </div>
                  )}

                  {doc.status === 'uploading' && (
                    <div className="w-full space-y-1.5">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-foreground font-medium">
                          Uploading
                        </span>
                        <span className="font-mono text-muted-foreground tabular-nums">
                          {doc.progress ?? 0}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-[var(--success)] transition-[width] duration-150"
                          style={{ width: `${doc.progress ?? 0}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {doc.status === 'failed' && (
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-2 min-w-0">
                        <AlertCircle
                          className="size-3.5 text-destructive shrink-0"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span className="text-[12px] text-foreground font-medium truncate">
                          Failed{doc.errorMessage ? ` · ${doc.errorMessage}` : ''}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => onRetryUpload(doc.id)}
                        aria-label={`Retry upload for ${doc.filename}`}
                        className="min-h-11 px-2.5 text-[12px] text-foreground hover:bg-secondary gap-1.5 shrink-0 rounded-md"
                      >
                        <RotateCcw className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                        <span>Retry</span>
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}
