import Link from 'next/link'
import { Show } from '@clerk/nextjs'
import {
  FileStack,
  FileText,
  Layers,
  Lock,
  Quote,
} from 'lucide-react'
import { KnowlyLogo } from './knowly-logo'
import { CtaSticker, HeroStickers } from './landing-stickers'
import { ScrollReveal } from './scroll-reveal'
import { ThemeToggle } from './theme-toggle'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-background text-[#171614] dark:text-foreground overflow-x-hidden">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-30 h-14 border-b border-border bg-white dark:bg-background">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 min-h-11 px-2 -ml-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <KnowlyLogo />
            <span className="font-semibold text-[16px] tracking-tight text-foreground">
              Knowly
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-2">
            <ThemeToggle />

            <Show when="signed-out">
              <Link
                href="/sign-in"
                className="inline-flex items-center justify-center min-h-11 px-3.5 rounded-lg text-[14px] font-medium text-foreground hover:bg-secondary active:scale-[0.98] transition-[colors,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center min-h-11 px-4 rounded-lg text-[14px] font-medium bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Get started
              </Link>
            </Show>

            <Show when="signed-in">
              <Link
                href="/"
                className="inline-flex items-center justify-center min-h-11 px-4 rounded-lg text-[14px] font-medium bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Open workspace
              </Link>
            </Show>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Centered Hero with Draggable Margin Stickers + Example Product Card */}
        <section className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 md:pt-24 md:pb-24">
          <HeroStickers />

          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-6">
            <h1 className="text-[38px] sm:text-[56px] leading-[1.06] font-semibold tracking-[-0.03em] text-[#171614] dark:text-foreground">
              Get answers from your PDFs, cited to the page.
            </h1>

            <p className="text-[16px] sm:text-[17.5px] leading-[1.6] text-[#52504E] dark:text-muted-foreground max-w-lg mx-auto">
              Upload PDF documents and ask questions in plain language. Every answer lists the file name and page number so you can verify the source.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center min-h-11 px-5 rounded-lg text-[15px] font-medium bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Get started
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center min-h-11 px-4 rounded-lg text-[15px] font-medium border border-border bg-white dark:bg-card text-foreground hover:bg-secondary active:scale-[0.98] transition-[colors,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Static Example Product Card */}
          <div className="mt-16 md:mt-20 max-w-3xl mx-auto">
            <div className="rounded-2xl border border-border bg-[#FAFAFA] dark:bg-card p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span
                    className="size-2 rounded-full bg-[var(--success)]"
                    aria-hidden="true"
                  />
                  <span className="text-[13.5px] font-medium text-foreground">
                    annual-report.pdf
                  </span>
                </div>
                <span className="font-mono text-[12px] text-muted-foreground bg-secondary px-2 py-0.5 rounded">
                  Example
                </span>
              </div>

              <div className="flex justify-end">
                <div className="rounded-xl px-4 py-3 bg-accent text-accent-foreground text-[15px] leading-[1.5] max-w-[85%]">
                  What was the Q3 operating margin and what changed?
                </div>
              </div>

              <div className="rounded-xl border border-border bg-white dark:bg-background p-4 space-y-3">
                <p className="text-[15px] leading-[1.55] text-foreground">
                  Operating margin was 18.4% in Q3, up 1.2 percentage points from Q2 due to lower cloud infrastructure costs after the July migration.
                </p>
                <div className="pt-3 border-t border-border flex flex-wrap items-center gap-2">
                  <span className="text-[12px] text-muted-foreground">
                    Sources
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary border border-border font-mono text-[12px] tabular-nums text-foreground">
                    <FileText
                      className="size-3.5 text-muted-foreground shrink-0"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>annual-report.pdf · Page 12</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works (Clean Numbered Steps) */}
        <section id="how-it-works" className="border-t border-border py-16 md:py-24">
          <ScrollReveal className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-xl mb-12 space-y-2">
              <p className="text-[12px] font-mono text-muted-foreground">
                How it works
              </p>
              <h2 className="text-[#171614] dark:text-foreground font-semibold tracking-tight">
                Three steps, no clutter
              </h2>
              <p className="text-[15.5px] text-muted-foreground">
                Drop a PDF into your workspace, ask a question, and verify the page number.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="space-y-3">
                <div className="size-8 rounded-full bg-accent text-accent-foreground font-mono text-[13px] font-medium flex items-center justify-center tabular-nums">
                  1
                </div>
                <h3 className="text-[17px] font-semibold text-foreground">
                  Upload your PDF
                </h3>
                <p className="text-[15px] leading-[1.55] text-muted-foreground">
                  Add any PDF up to 25 MB. Knowly splits and indexes the pages in a background queue and shows live progress.
                </p>
              </div>

              <div className="space-y-3">
                <div className="size-8 rounded-full bg-accent text-accent-foreground font-mono text-[13px] font-medium flex items-center justify-center tabular-nums">
                  2
                </div>
                <h3 className="text-[17px] font-semibold text-foreground">
                  Ask in plain language
                </h3>
                <p className="text-[15px] leading-[1.55] text-muted-foreground">
                  Type a question about your files. Matching passages are retrieved only from the documents in your account.
                </p>
              </div>

              <div className="space-y-3">
                <div className="size-8 rounded-full bg-accent text-accent-foreground font-mono text-[13px] font-medium flex items-center justify-center tabular-nums">
                  3
                </div>
                <h3 className="text-[17px] font-semibold text-foreground">
                  Check the page
                </h3>
                <p className="text-[15px] leading-[1.55] text-muted-foreground">
                  Read the streamed answer and follow the file name and page number chips listed underneath.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Pastel Bento Grid (StickItUp-style layout & colors) */}
        <section className="border-t border-border py-16 md:py-24">
          <ScrollReveal className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl mx-auto text-center space-y-2">
              <h2 className="text-[28px] sm:text-[36px] leading-[1.15] font-semibold tracking-[-0.02em] text-[#171614] dark:text-foreground">
                Everything you need to check sources.
              </h2>
              <p className="text-[15.5px] text-muted-foreground">
                No filler dashboards. Just your uploaded PDFs, a visible processing queue, and answers tied to the page.
              </p>
            </div>

            {/* Bento: Tall Yellow Left Card + 2 Top Cards (Coral & Lime) + Wide Blue Bottom Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tall Left Card: Warm Yellow */}
              <div className="md:row-span-2 rounded-2xl bg-[#FDE68A] text-[#171614] dark:bg-[#2B2514] dark:text-[#EDE9E3] p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="size-9 rounded-lg bg-black/10 dark:bg-white/10 flex items-center justify-center">
                    <Quote className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h3 className="text-[20px] font-semibold tracking-tight">
                    Answers cite the page
                  </h3>
                  <p className="text-[15px] leading-[1.55] opacity-85">
                    Every response lists deduplicated source chips showing the exact PDF name and page number for each retrieved passage.
                  </p>
                </div>

                {/* Mini Citation Preview */}
                <div className="rounded-xl bg-white/85 dark:bg-[#171614]/80 p-4 space-y-2.5 border border-black/5 dark:border-white/10">
                  <p className="text-[13.5px] font-medium">
                    Verified reference
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/5 dark:bg-white/10 font-mono text-[12px] tabular-nums">
                      contract.pdf · p. 4
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/5 dark:bg-white/10 font-mono text-[12px] tabular-nums">
                      contract.pdf · p. 9
                    </span>
                  </div>
                </div>
              </div>

              {/* Top Middle: Soft Coral */}
              <div className="rounded-2xl bg-[#FECACA] text-[#171614] dark:bg-[#2E1A1E] dark:text-[#EDE9E3] p-6 space-y-3">
                <div className="size-9 rounded-lg bg-black/10 dark:bg-white/10 flex items-center justify-center">
                  <FileStack className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
                </div>
                <h3 className="text-[18px] font-semibold tracking-tight">
                  One workspace for all PDFs
                </h3>
                <p className="text-[14.5px] leading-[1.55] opacity-85">
                  Upload multiple files, track live upload and processing progress, and query across your library.
                </p>
              </div>

              {/* Top Right: Soft Lime */}
              <div className="rounded-2xl bg-[#D9F99D] text-[#171614] dark:bg-[#1B2918] dark:text-[#EDE9E3] p-6 space-y-3">
                <div className="size-9 rounded-lg bg-black/10 dark:bg-white/10 flex items-center justify-center">
                  <Layers className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
                </div>
                <h3 className="text-[18px] font-semibold tracking-tight">
                  Works on long documents
                </h3>
                <p className="text-[14.5px] leading-[1.55] opacity-85">
                  Multi-page manuals and reports up to 25 MB are chunked and embedded in batches in the background.
                </p>
              </div>

              {/* Bottom Wide: Soft Blue */}
              <div className="md:col-span-2 rounded-2xl bg-[#DBEAFE] text-[#171614] dark:bg-[#192231] dark:text-[#EDE9E3] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-3 max-w-md">
                  <div className="size-9 rounded-lg bg-black/10 dark:bg-white/10 flex items-center justify-center">
                    <Lock className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h3 className="text-[18px] font-semibold tracking-tight">
                    Private to your account, delete anytime
                  </h3>
                  <p className="text-[14.5px] leading-[1.55] opacity-85">
                    Every chunk is scoped to your user ID. Deleting a PDF removes both the file on disk and all indexed vectors.
                  </p>
                </div>

                <div className="rounded-xl bg-white/85 dark:bg-[#171614]/80 px-4 py-3 border border-black/5 dark:border-white/10 font-mono text-[12px] shrink-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-[var(--success)]" aria-hidden="true" />
                    <span>Isolated by userId</span>
                  </div>
                  <div className="opacity-70">DELETE /documents/:file</div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Final CTA */}
        <section className="border-t border-border py-16 md:py-20">
          <ScrollReveal className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="relative rounded-2xl border border-border bg-[#FAFAFA] dark:bg-card p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <CtaSticker />
              <div className="space-y-1.5 max-w-lg">
                <h2 className="text-foreground font-semibold tracking-tight">
                  Start reading your PDFs with page citations.
                </h2>
                <p className="text-[15.5px] text-muted-foreground">
                  Create an account and upload your first document.
                </p>
              </div>
              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center min-h-11 px-5 rounded-lg text-[15px] font-medium bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Get started
              </Link>
            </div>
          </ScrollReveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-white dark:bg-background py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13.5px] text-muted-foreground">
          <div className="flex items-center gap-2">
            <KnowlyLogo className="size-4" />
            <span className="font-medium text-foreground">Knowly</span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="#privacy"
              className="inline-flex items-center min-h-11 px-1 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Privacy
            </a>
            <span>© 2026 Knowly</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
