import Image from 'next/image'

export function KnowlyLogo({ className = '' }: { className?: string }) {
  return (
    <Image
      src="/knowly.png"
      alt="Knowly"
      width={24}
      height={24}
      className={`size-6 rounded-md object-contain shrink-0 ${className}`}
      priority
    />
  )
}
