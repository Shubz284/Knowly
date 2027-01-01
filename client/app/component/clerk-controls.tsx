'use client'

import { useSyncExternalStore } from 'react'
import { useParams } from 'next/navigation'
import { SignIn, SignUp, UserButton } from '@clerk/nextjs'

const emptySubscribe = () => () => {}

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })
  return () => observer.disconnect()
}

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
}

function useIsDark() {
  return useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains('dark'),
    () => false
  )
}

function getClerkAppearance(isDark: boolean) {
  return {
    variables: isDark
      ? {
          colorBackground: '#201E1B',
          colorForeground: '#EDE9E3',
          colorMutedForeground: '#A8A29A',
          colorText: '#EDE9E3',
          colorTextSecondary: '#A8A29A',
          colorPrimary: '#FFFFFF',
          colorPrimaryForeground: '#171614',
          colorTextOnPrimaryBackground: '#171614',
          colorInputBackground: '#171614',
          colorInputText: '#EDE9E3',
          colorInputForeground: '#EDE9E3',
          colorNeutral: '#EDE9E3',
          borderRadius: '0.5rem',
        }
      : {
          colorBackground: '#FFFFFF',
          colorForeground: '#52504E',
          colorMutedForeground: '#736E6A',
          colorText: '#52504E',
          colorTextSecondary: '#736E6A',
          colorPrimary: '#171614',
          colorPrimaryForeground: '#FFFFFF',
          colorTextOnPrimaryBackground: '#FFFFFF',
          colorInputBackground: '#F7F5F0',
          colorInputText: '#52504E',
          colorInputForeground: '#52504E',
          colorNeutral: '#52504E',
          borderRadius: '0.5rem',
        },
  }
}

export function SafeUserButton() {
  const isClient = useIsClient()

  if (!isClient) {
    return <div className="size-7 rounded-full bg-muted" aria-hidden="true" />
  }

  return <UserButton />
}

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const isStart = !useParams()[mode]
  const isClient = useIsClient()
  const isDark = useIsDark()

  if (!isClient) {
    return (
      <div
        className="w-full max-w-[400px] h-14 rounded-xl bg-[var(--shade)] motion-safe:animate-pulse"
        aria-hidden="true"
      />
    )
  }

  const appearance = {
    variables: {
      ...getClerkAppearance(isDark).variables,
      fontFamily: "'Geist Variable', sans-serif",
    },
    elements: {
      header: isStart ? 'hidden!' : '',
      rootBox: 'w-full! max-w-[420px]!',
      cardBox: 'w-full! bg-transparent! shadow-none! border-none!',
      card: 'p-0! bg-transparent! shadow-none!',
      socialButtonsBlockButton: 'min-h-14! rounded-xl! bg-transparent! text-[var(--ink)]! border! border-[#80847d]! hover:bg-[var(--shade)]!',
      socialButtonsBlockButtonText: 'text-base! text-[var(--ink)]! font-medium!',
      footer: 'bg-none! bg-transparent! px-0!',
      footerAction: 'justify-start! px-0!',
      footerActionText: 'text-[var(--ink)]! text-base!',
      footerActionLink: 'text-[#476907]! dark:text-[var(--lime)]! text-base! font-semibold! hover:underline!',
    },
  }

  return mode === 'sign-in' ? (
    <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" appearance={appearance} />
  ) : (
    <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" appearance={appearance} />
  )
}
