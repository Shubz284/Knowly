import { FileText } from 'lucide-react'
import Link from 'next/link'
import { KnowlyLogo } from '@/app/component/knowly-logo'
import { SafeSignUp } from '@/app/component/clerk-controls'
import { ThemeToggle } from '@/app/component/theme-toggle'
import '@/app/component/landing.css'
import './signup.css'

function CitationPreview() {
  return (
    <figure className="signup-preview" aria-label="Example question and cited answer">
      <p className="signup-question">How did revenue change?</p>
      <svg className="signup-arrow" viewBox="0 0 40 110" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M17 3 Q45 54 7 104 M6 95 L7 104 L16 100" />
      </svg>
      <div className="signup-report" aria-hidden>
        <h2>Q4 Research Report</h2>
        Financial Performance &amp; Key Insights
        <section>
          <h3>Executive Summary</h3>
          <mark>Revenue increased by 18%.</mark>
          <p>This growth was driven by higher demand across core markets and improved conversion rates.</p>
        </section>
        <section>
          <h3>Quarterly Revenue</h3>
          <div className="signup-chart">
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
          <h1>Welcome to <em>Knowly.</em></h1>
          <p>Create an account to start asking questions.</p>
          <SafeSignUp />
        </section>
        <CitationPreview />
      </main>
    </div>
  )
}
