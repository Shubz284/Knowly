'use client'

import ChatComponent from './chat'
import { SafeUserButton } from './clerk-controls'
import FileUploadComponent from './file-uploads'
import { KnowlyLogo } from './knowly-logo'
import { ThemeToggle } from './theme-toggle'
import { useChat } from '@/hooks/useChat'
import { useUpload } from '@/hooks/useUpload'

export default function Workspace() {
  const {
    documents,
    isLoadingDocuments,
    validationError,
    uploadFile,
    retryUpload,
    deleteDocument,
    clearDocuments,
    dismissValidationError,
  } = useUpload()

  const {
    messages,
    isThinking,
    error,
    sendMessage,
    retryLastMessage,
    clearChat,
  } = useChat()

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-background">
      <header className="h-14 border-b border-border bg-background px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shrink-0">
        <div className="flex items-center gap-2.5">
          <KnowlyLogo className="text-foreground" />
          <span className="font-semibold tracking-tight text-foreground text-[16px]">
            Knowly
          </span>
          <span className="text-border select-none" aria-hidden="true">
            /
          </span>
          <span className="text-[13.5px] text-muted-foreground hidden sm:inline">
            Document Workspace
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="min-h-11 min-w-11 flex items-center justify-center">
            <SafeUserButton />
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col min-h-0">
        <div className="flex flex-col lg:flex-row flex-1 min-h-0">
          <FileUploadComponent
            documents={documents}
            isLoadingDocuments={isLoadingDocuments}
            validationError={validationError}
            onDismissError={dismissValidationError}
            onUploadFile={uploadFile}
            onRetryUpload={retryUpload}
            onDeleteDocument={deleteDocument}
            onClearAll={clearDocuments}
          />
          <ChatComponent
            messages={messages}
            isThinking={isThinking}
            error={error}
            hasDocuments={documents.length > 0}
            onSendMessage={sendMessage}
            onRetry={retryLastMessage}
            onClearChat={clearChat}
          />
        </div>
      </main>
    </div>
  )
}
