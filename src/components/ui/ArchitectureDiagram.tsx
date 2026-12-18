import { ChevronDown, ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import type { ArchLayer } from '../../types'
import { EvidenceBadge } from './EvidenceBadge'

export function ArchitectureDiagram({ layers, caption }: { layers: ArchLayer[]; caption: string }) {
  return (
    <figure>
      <div className="card p-4 sm:p-6" role="group" aria-label="System architecture diagram, read left to right on wide screens or top to bottom on narrow screens">
        <ol className="flex flex-col items-stretch gap-2 lg:flex-row lg:gap-0">
          {layers.map((layer, i) => (
            <Fragment key={layer.label}>
              <li className="flex min-w-0 flex-1 flex-col gap-2">
                <p className="font-mono text-[0.68rem] uppercase tracking-widest text-faint">{layer.label}</p>
                {layer.nodes.map((n) => (
                  <div key={n.name} className="spot relative flex-1 rounded-xl border border-line p-3.5" style={{ background: 'color-mix(in srgb, var(--ink) 3%, transparent)' }}>
                    <p className="text-[0.92rem] font-semibold leading-snug">{n.name}</p>
                    {n.note && <p className="mt-1 text-[0.8rem] leading-snug text-mute">{n.note}</p>}
                    {n.status && (
                      <div className="mt-2.5">
                        <EvidenceBadge status={n.status} compact />
                      </div>
                    )}
                  </div>
                ))}
              </li>
              {i < layers.length - 1 && (
                <li aria-hidden className="flex items-center justify-center py-0.5 text-brand lg:w-8 lg:shrink-0 lg:pt-6">
                  <ChevronDown size={20} className="lg:hidden" />
                  <ChevronRight size={20} className="hidden lg:block" />
                </li>
              )}
            </Fragment>
          ))}
        </ol>
      </div>
      <figcaption className="mt-3 text-sm text-faint">{caption}</figcaption>
    </figure>
  )
}
