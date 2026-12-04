export function StarIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .6c.28 0 .5.3.58.74l.95 6.55 4.62-4.72c.32-.33.86-.12 1.04.24.14.28.06.64-.2.9l-4.7 4.62 6.55.95c.44.08.74.3.74.58s-.3.5-.74.58l-6.55.95 4.7 4.62c.26.26.34.62.2.9-.18.36-.72.57-1.04.24l-4.62-4.72-.95 6.55c-.08.44-.3.74-.58.74s-.5-.3-.58-.74l-.95-6.55-4.62 4.72c-.32.33-.86.12-1.04-.24-.14-.28-.06-.64.2-.9l4.7-4.62-6.55-.95C.9 12.5.6 12.28.6 12s.3-.5.74-.58l6.55-.95-4.7-4.62c-.26-.26-.34-.62-.2-.9.18-.36.72-.57 1.04-.24l4.62 4.72.95-6.55C11.5.9 11.72.6 12 .6z" />
    </svg>
  )
}

export function BloomIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1.4c.22 0 .4.24.46.58l.7 5.55 3.55-3.9c.28-.3.74-.1.9.2.12.24.04.54-.18.76l-3.9 3.5 5.55.7c.34.06.58.24.58.46s-.24.4-.58.46l-5.55.7 3.9 3.5c.22.22.3.52.18.76-.16.3-.62.5-.9.2l-3.55-3.9-.7 5.55c-.06.34-.24.58-.46.58s-.4-.24-.46-.58l-.7-5.55-3.55 3.9c-.28.3-.74.1-.9-.2-.12-.24-.04-.54.18-.76l3.9-3.5-5.55-.7C1.64 12.4 1.4 12.22 1.4 12s.24-.4.58-.46l5.55-.7-3.9-3.5c-.22-.22-.3-.52-.18-.76.16-.3.62-.5.9-.2l3.55 3.9.7-5.55c.06-.34.24-.58.46-.58z" />
    </svg>
  )
}

export function HeartIcon({ filled = false }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 20s-7-4.4-9.2-8.2C1.2 9.2 2.5 6 5.6 5.4c1.8-.3 3.5.5 4.4 1.9.9-1.4 2.6-2.2 4.4-1.9 3.1.6 4.4 3.8 2.8 6.4C19 15.6 12 20 12 20z" />
    </svg>
  )
}

export function ArrowUpRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  )
}
