import Link from 'next/link'
import { KnowlyLogo } from '@/app/component/knowly-logo'
import { SafeSignIn } from '@/app/component/clerk-controls'
import { ThemeToggle } from '@/app/component/theme-toggle'

export default function SignInPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-background text-foreground">
      <header className="h-14 px-4 sm:px-6 flex items-center justify-between border-b border-border">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 min-h-11 px-2 -ml-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <KnowlyLogo />
          <span className="font-semibold text-[16px] tracking-tight text-foreground">
            Knowly
          </span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        <SafeSignIn />
      </main>
    </div>
  )
}
