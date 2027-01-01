import Link from 'next/link'
import { KnowlyLogo } from '@/app/component/knowly-logo'
import { SafeSignUp } from '@/app/component/clerk-controls'
import { ThemeToggle } from '@/app/component/theme-toggle'
import '@/app/component/landing.css'
import './signup.css'

function ReportPreview() {
  return (
    <figure className="signup-preview" aria-label="Example answer citing page 12 of an annual report">
      <div className="signup-report" aria-hidden>
        <svg viewBox="0 0 50 100" className="signup-clip" fill="none" strokeWidth="4">
          <defs>
            <linearGradient id="metal">
              <stop stopColor="#555" />
              <stop offset=".45" stopColor="#fafafa" />
              <stop offset="1" stopColor="#666" />
            </linearGradient>
          </defs>
          <path stroke="url(#metal)" d="M10 25V19a15 15 0 0 1 30 0v62a12 12 0 0 1-24 0V26a8 8 0 0 1 16 0v47" />
        </svg>
        <strong>Annual Report</strong>
        <div className="signup-lines" />
        <mark>Revenue grew by 24%.</mark>
        <div className="signup-lines" />
        <div className="signup-chart">
          {[22, 36, 44, 62, 70, 87].map(height => (
            <span key={height} style={{ height: height + '%' }} />
          ))}
        </div>
      </div>
      <figcaption className="signup-answer">
        <KnowlyLogo className="size-[5cqw] text-[var(--lime)]" />
        <strong>Revenue grew by 24%.</strong>
        <span>Annual report.pdf · p. 12</span>
        <svg viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
          <path d="M53 6Q57 39 9 43m12-12L7 43l15 10" />
        </svg>
      </figcaption>
    </figure>
  )
}

export default function SignUpPage() {
  return (
    <div className="signup signup-page">
      <header className="flex items-center justify-between px-[4%] py-4">
        <Link href="/" className="kl-brand rounded-lg focus-visible:ring-2">
          <KnowlyLogo className="size-8" />
          Knowly
        </Link>
        <ThemeToggle />
      </header>
      <main className="signup-main">
        <section className="signup-form">
          <h1>Welcome to <em>Knowly</em></h1>
          <p>Create an account to start asking questions about your PDFs.</p>
          <SafeSignUp />
        </section>
        <ReportPreview />
      </main>
    </div>
  )
}
