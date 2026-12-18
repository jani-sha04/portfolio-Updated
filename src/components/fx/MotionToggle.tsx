import { Pause, Play } from 'lucide-react'
import { useState } from 'react'

/** Lets any visitor pause the decorative motion (orbits, floating items, marquee, particles). Remembered locally. */
export function MotionToggle() {
  const [paused, setPaused] = useState(() => document.documentElement.dataset.motion === 'off')
  const toggle = () => {
    const next = !paused
    setPaused(next)
    if (next) document.documentElement.dataset.motion = 'off'
    else delete document.documentElement.dataset.motion
    try {
      if (next) localStorage.setItem('motion', 'off')
      else localStorage.removeItem('motion')
    } catch {
      /* ignore */
    }
  }
  return (
    <button type="button" aria-pressed={paused} onClick={toggle} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-3.5 text-xs font-medium text-mute transition-colors hover:text-ink">
      {paused ? <Play size={13} aria-hidden /> : <Pause size={13} aria-hidden />}
      {paused ? 'Resume background animation' : 'Pause background animation'}
    </button>
  )
}
