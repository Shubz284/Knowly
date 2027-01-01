import { FileText } from 'lucide-react'
import Link from 'next/link'
import { KnowlyLogo } from '@/app/component/knowly-logo'
import { AuthForm } from '@/app/component/clerk-controls'
import { ThemeToggle } from '@/app/component/theme-toggle'
import '@/app/component/landing.css'
import './auth.css'

function CitationPreview() {
  return (
    <figure className="auth-preview" aria-label="Example question and cited answer">
      <p className="auth-question">How did revenue change?</p>
      <svg className="auth-arrow" viewBox="0 0 40 110" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M17 3 Q45 54 7 104 M6 95 L7 104 L16 100" />
      </svg>
      <div className="auth-report" aria-hidden>
        <h2>Q4 Research Report</h2>
        Financial Performance &amp; Key Insights
        <section>
          <h3>Executive Summary</h3>
          <mark>Revenue increased by 18%.</mark>
          <p>This growth was driven by higher demand across core markets and improved conversion rates.</p>
        </section>
        <section>
          <h3>Quarterly Revenue</h3>
          <div className="auth-chart">
            {[50, 64, 80, 94.4].map((value, index) => (
              <span key={value} style={{ height: value + '%' }}>Q{index + 1}</span>
            ))}
          </div>
        </section>
      </div>
      <figcaption>
        Revenue grew 18% in Q4.
        <span><FileText aria-hidden /> Q4 Report.pdf · p. 6</span>
      </figcaption>
    </figure>
  )
}

export function AuthPage({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const signingIn = mode === 'sign-in'

  return (
    <div className="auth auth-page">
      <header className="flex items-center justify-between px-[4%] py-4">
        <Link href="/" className="kl-brand rounded-lg focus-visible:ring-2">
          <KnowlyLogo className="size-8" />
          Knowly
        </Link>
        <ThemeToggle />
      </header>
      <main className="auth-main">
        <section className="auth-form">
          <h1>{signingIn ? 'Welcome' : 'Welcome to'} <em>{signingIn ? 'back.' : 'Knowly.'}</em></h1>
          <p>{signingIn ? 'Sign in to return to your PDF workspace.' : 'Create an account to start asking questions.'}</p>
          <AuthForm mode={mode} />
        </section>
        <CitationPreview />
      </main>
    </div>
  )
}
