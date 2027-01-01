import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import localFont from 'next/font/local'
import './globals.css'
import { Suspense } from 'react'

const plusJakarta = localFont({
  src: '../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2',
  weight: '200 800',
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: 'Knowly — Chat with your PDFs',
  description:
    'Upload PDF documents and ask questions in plain language. Every answer cites the exact file name and page number.',
  openGraph: {
    title: 'Knowly — Chat with your PDFs',
    description:
      'Upload PDF documents and ask questions in plain language. Every answer cites the exact file name and page number.',
    type: 'website',
  },
}

function AppLoadingSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="h-14 border-b border-border px-4 sm:px-6 flex items-center justify-between">
        <div className="h-5 w-28 rounded bg-muted animate-pulse" />
        <div className="h-8 w-20 rounded bg-muted animate-pulse" />
      </div>
      <div className="flex-1 flex flex-col lg:flex-row">
        <div className="w-full lg:w-80 xl:w-96 border-b lg:border-b-0 lg:border-r border-border p-5 space-y-4">
          <div className="h-36 rounded-xl bg-muted animate-pulse" />
          <div className="h-16 rounded-xl bg-muted animate-pulse" />
          <div className="h-16 rounded-xl bg-muted animate-pulse" />
        </div>
        <div className="flex-1 p-6 space-y-4">
          <div className="h-24 max-w-xl rounded-xl bg-muted animate-pulse" />
        </div>
      </div>
    </div>
  )
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider
      localization={{
        signIn: {
          start: {
            title: 'Sign in to Knowly',
            subtitle: 'Continue to your PDF workspace',
          },
        },
        signUp: {
          start: {
            title: 'Create your Knowly account',
            subtitle: 'Continue to your PDF workspace',
          },
        },
      }}
    >
      <html lang="en" className={plusJakarta.variable} suppressHydrationWarning>
        <head>
          <script
            dangerouslySetInnerHTML={{
              __html: `try { const theme = localStorage.getItem("knowly-theme"); document.documentElement.classList.toggle("dark", theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches) } catch {}`,
            }}
          />
        </head>
        <body
          className={`${plusJakarta.className} min-h-screen bg-background text-foreground antialiased selection:bg-accent selection:text-accent-foreground`}
        >
          <Suspense fallback={<AppLoadingSkeleton />}>{children}</Suspense>
        </body>
      </html>
    </ClerkProvider>
  )
}
