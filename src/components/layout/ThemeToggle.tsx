import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../lib/theme'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const reduce = useReducedMotion()
  const isDark = theme === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`relative inline-flex h-11 w-[4.1rem] shrink-0 items-center rounded-full border border-line bg-panel px-1 transition-colors hover:border-[color-mix(in_srgb,var(--brand)_50%,var(--line))] ${className}`}
    >
      <span className="sr-only">{label}</span>
      <Sun size={14} aria-hidden className="absolute left-2.5 text-faint" />
      <Moon size={14} aria-hidden className="absolute right-2.5 text-faint" />
      <motion.span
        aria-hidden
        className="relative grid h-8 w-8 place-items-center rounded-full bg-brand text-[var(--brand-ink)] shadow-md"
        animate={{ x: isDark ? 26 : 0 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 30 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={theme}
            initial={reduce ? false : { rotate: -70, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { rotate: 70, opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.18 }}
            className="grid place-items-center"
          >
            {isDark ? <Moon size={15} /> : <Sun size={15} />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  )
}
