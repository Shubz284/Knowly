export function KnowlyLogo({
  className = 'size-6 text-[var(--signal,#83bc12)]',
}: {
  className?: string
}) {
  return (
    <svg
      className={className}
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden
    >
      <path d="M2 4h8v24H2zM12 15V6l15-4v9zM12 17l15 4v9l-15-5z" />
    </svg>
  )
}
