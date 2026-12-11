/* Hallmark · component: badge · genre: modern-minimal · theme: design.md
 * pre-emit critique: P5 H5 E5 S5 R5 V5
 * states: hollow typographic tag (surface · on-accent) · contrast: pass
 */
import { memo } from 'react'
import type { AreaStatus } from '@/types/parking'

const STATUS_STYLE: Record<AreaStatus, string> = {
  Tersedia: 'border-[var(--color-ok)]/35 bg-[var(--color-ok-bg)]/70 text-[var(--color-ok)]',
  'Hampir Penuh': 'border-[var(--color-warn)]/40 bg-[var(--color-warn-bg)]/70 text-[var(--color-warn)]',
  Penuh: 'border-[var(--color-full)]/40 bg-[var(--color-full-bg)]/70 text-[var(--color-full)]',
}

export const StatusBadge = memo(function StatusBadge({
  status,
  tone = 'surface',
}: {
  status: AreaStatus
  tone?: 'surface' | 'on-accent'
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[10px] leading-snug font-bold tracking-[0.04em] uppercase whitespace-nowrap backdrop-blur-[3px] backdrop-saturate-150 shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] ${
        tone === 'on-accent'
          ? 'border-[var(--color-accent-ink)]/45 bg-[var(--color-ink)]/14 text-[var(--color-accent-ink)]'
          : STATUS_STYLE[status]
      }`}
    >
      {status}
    </span>
  )
})
