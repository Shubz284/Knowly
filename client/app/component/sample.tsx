'use client'

import { useState } from 'react'
import { FileText, ArrowDownRight, Check } from 'lucide-react'

const examples = [
  {
    title: 'Contract',
    file: 'Service Agreement',
    page: 12,
    question: 'When can we cancel?',
    answer: 'Either party can cancel with at least 30 days’ written notice.',
    heading: '8.2   Termination',
    before:
      'The initial term of this agreement is twelve months from the effective date.',
    quote:
      'Either party may terminate this agreement by giving at least 30 days’ written notice to the other party.',
    after: 'All outstanding fees remain payable on termination.',
  },
  {
    title: 'Financial report',
    file: 'Q4 Report',
    page: 6,
    question: 'How did revenue change?',
    answer:
      'Revenue rose 18% from the previous quarter, reaching $1.24 million.',
    heading: 'Quarterly results',
    before:
      'New customer accounts drove most of the growth in the fourth quarter.',
    quote: 'Revenue reached $1.24 million, up 18% quarter over quarter.',
    after: 'Renewal rates remained stable across all regions.',
  },
  {
    title: 'Policy',
    file: 'Travel Policy',
    page: 4,
    question: 'When do I submit receipts?',
    answer: 'Submit itemized receipts within 14 days of returning from a trip.',
    heading: 'Expense claims',
    before:
      'Submit one claim for each business trip using the expenses portal.',
    quote:
      'Employees must attach itemized receipts within 14 days of their return.',
    after: 'Your manager will review the claim before reimbursement.',
  },
]

export function Sample() {
  const [sample, select] = useState(examples[0])
  const [verified, verify] = useState(false)
  return (
    <section id="demo" className="kl-demo">
      <h2>
        See it <em>in action.</em>
      </h2>
      <div className="kl-options" role="group" aria-label="Sample document">
        {examples.map((item) => (
          <button
            key={item.title}
            aria-pressed={item === sample}
            onClick={() => {
              select(item)
              verify(false)
            }}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div className="kl-preview" key={sample.file} aria-live="polite">
        <div>
          <small>Sample question</small>
          <h3>{sample.question}</h3>
          <p>{sample.answer}</p>
          <button aria-pressed={verified} onClick={() => verify(!verified)}>
            {verified ? <Check size={16} /> : <ArrowDownRight size={16} />}
            {verified ? 'Hide highlight' : 'Highlight source'} · p.{' '}
            {sample.page}
          </button>
        </div>
        <article>
          <small>
            <FileText size={16} /> {sample.file}.pdf{' '}
            <span>p. {sample.page}</span>
          </small>
          <h3>{sample.heading}</h3>
          {sample.before}{' '}
          <mark className={verified ? 'active' : ''}>{sample.quote}</mark>{' '}
          {sample.after}
        </article>
      </div>
    </section>
  )
}
