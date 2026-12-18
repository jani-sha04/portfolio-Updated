import type { ReactNode } from 'react'

/** Wrap a button/link: the CustomCursor pulls it toward the pointer when near (desktop, motion allowed). */
export function Magnetic({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span data-magnetic className={`inline-flex will-change-transform ${className}`}>
      {children}
    </span>
  )
}
