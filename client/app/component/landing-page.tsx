import Link from 'next/link'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  FileText,
  Paperclip,
  Plus,
  Quote,
} from 'lucide-react'
import { ThemeToggle } from './theme-toggle'
import { Sample } from './sample'
import './landing.css'

function Brand() {
  return (
    <a href="#top" className="kl-brand" aria-label="Knowly home">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="currentColor"
        aria-hidden
      >
        <path d="M2 4h8v24H2zM12 15V6l15-4v9zM12 17l15 4v9l-15-5z" />
      </svg>
      Knowly
    </a>
  )
}

function Desk() {
  return (
    <div className="kl-desk" aria-hidden>
      <div className="kl-paper kl-contract">
        <Paperclip className="kl-clip" size={42} strokeWidth={1.2} />
        <small>
          <FileText size={15} /> Service Agreement.pdf
        </small>
        <strong>8.2 Termination</strong>
        Either party may terminate this agreement with{' '}
        <mark>30 days’ written notice.</mark>
      </div>
      <div className="kl-paper kl-chart">
        <small>Quarterly revenue</small>
        <strong>
          $1.24M <span>↗ 18%</span>
        </strong>
        <div>
          {[30, 44, 38, 52, 48, 68, 61, 78, 72, 94].map((h) => (
            <i key={h} style={{ height: h + '%' }} />
          ))}
        </div>
      </div>
      <div className="kl-paper kl-note">
        When can
        <br />
        we cancel?
        <svg
          width="73"
          height="28"
          viewBox="0 0 73 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M3 7Q30 36 68 5M55 5L69 4 65 18" />
        </svg>
      </div>
      <div className="kl-paper kl-source">
        <Quote size={17} fill="currentColor" />
        30 days’ notice <small>Agreement · p. 12</small>
      </div>
    </div>
  )
}

const questions = [
  [
    'What can I upload?',
    'You can upload PDF files up to 25 MB each. Once a file is marked Ready, you can ask questions about it.',
  ],
  [
    'How can I check an answer?',
    'Look below the answer for the file name and page number. Open that page in your PDF to check the wording and context.',
  ],
  [
    'Can I ask about multiple PDFs?',
    'Yes. Knowly searches across the PDFs in your workspace. Name the documents in your question to make your comparison more specific.',
  ],
  [
    'How do I remove a document?',
    'Use the trash icon beside the file in your workspace. Deleting a PDF also removes its passages from future searches.',
  ],
]

export default function LandingPage() {
  return (
    <div className="kl" id="top">
      <header>
        <Brand />
        <nav>
          <a href="#demo">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div>
          <ThemeToggle />
          <Link href="/sign-in">Sign in</Link>
          <Link href="/sign-up" className="kl-btn">
            Get started <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>
      <main>
        <section className="kl-hero">
          <Desk />
          <div className="kl-intro">
            <h1>
              Find the answer.
              <br />
              Keep the{' '}
              <em>
                proof.
                <svg
                  viewBox="0 0 200 20"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path
                    d="M3 16Q86 -2 196 9Q80 4 34 17"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </em>
            </h1>
            <p>
              Ask questions about your PDFs and get answers with page references
              you can check.
            </p>
            <div>
              <Link className="kl-btn" href="/sign-up">
                Get started <ArrowRight size={18} />
              </Link>
              <a className="kl-btn kl-secondary" href="#demo">
                Try a sample <ArrowDown size={16} />
              </a>
            </div>
          </div>
        </section>
        <Sample />
        <section className="kl-faq" id="faq">
          <h2>
            Common <em>questions</em>
          </h2>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={20} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="kl-end">
          <h2>
            Bring your own <em>PDF.</em>
          </h2>
          <Link href="/sign-up" className="kl-btn">
            Get started <ArrowUpRight size={18} />
          </Link>
        </section>
      </main>
      <footer>
        <Brand />
        <a href="#demo">How it works</a>
        <a href="#faq">FAQ</a>
        <a href="#top">
          Back to top <ArrowUp size={15} />
        </a>
      </footer>
    </div>
  )
}
