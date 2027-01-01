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
    elements: {
      cardBox: 'shadow-none border border-border rounded-xl overflow-hidden',
      card: isDark
        ? '!bg-[#201E1B] !text-[#EDE9E3] shadow-none'
        : '!bg-[#FFFFFF] !text-[#52504E] shadow-none',
      headerTitle: isDark
        ? '!text-[#EDE9E3] font-medium'
        : '!text-[#171614] font-medium',
      headerSubtitle: isDark ? '!text-[#A8A29A]' : '!text-[#736E6A]',
      socialButtonsBlockButton: isDark
        ? '!bg-[#282622] !text-[#EDE9E3] !border !border-[#2D2A26] hover:!bg-[#322F2A] min-h-11'
        : '!bg-[#EFECE6] !text-[#2B2927] !border !border-[#E5E0D8] hover:!bg-[#E5E0D8] min-h-11',
      socialButtonsBlockButtonText: isDark
        ? '!text-[#EDE9E3] font-medium'
        : '!text-[#2B2927] font-medium',
      formButtonPrimary: isDark
        ? '!bg-[#FFFFFF] !text-[#171614] hover:!bg-[#EDE9E3] min-h-11 shadow-none font-medium'
        : '!bg-[#171614] !text-[#FFFFFF] hover:!bg-[#2B2927] min-h-11 shadow-none font-medium',
      formFieldInput: isDark
        ? '!bg-[#171614] !text-[#EDE9E3] !border-[#2D2A26] min-h-11'
        : '!bg-[#F7F5F0] !text-[#52504E] !border-[#E2DDD5] min-h-11',
      formFieldLabel: isDark ? '!text-[#EDE9E3]' : '!text-[#52504E]',
      footer: isDark ? '!bg-[#201E1B] !text-[#A8A29A]' : '!bg-[#FFFFFF] !text-[#736E6A]',
      footerActionText: isDark ? '!text-[#A8A29A]' : '!text-[#736E6A]',
      footerActionLink: isDark
        ? '!text-[#EDE9E3] underline hover:opacity-80'
        : '!text-[#171614] underline hover:opacity-80',
      identityPreviewText: isDark ? '!text-[#EDE9E3]' : '!text-[#52504E]',
      dividerLine: isDark ? '!bg-[#2D2A26]' : '!bg-[#E5E0D8]',
      dividerText: isDark ? '!text-[#A8A29A]' : '!text-[#736E6A]',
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

export function SafeSignIn() {
  const isClient = useIsClient()
  const isDark = useIsDark()

  if (!isClient) {
    return (
      <div
        className="w-full max-w-[400px] h-[420px] rounded-xl border border-border bg-card animate-pulse"
        aria-hidden="true"
      />
    )
  }

  return (
    <SignIn
      key={isDark ? 'dark' : 'light'}
      routing="path"
      path="/sign-in"
      signUpUrl="/sign-up"
      appearance={getClerkAppearance(isDark)}
    />
  )
}

export function SafeSignUp() {
  const isStart = !useParams()['sign-up']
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

  return (
    <SignUp
      key={isDark ? 'dark' : 'light'}
      routing="path"
      path="/sign-up"
      signInUrl="/sign-in"
      appearance={{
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
      }}
    />
  )
}
