/* Hallmark · component: badge · genre: modern-minimal · theme: design.md
 * pre-emit critique: P5 H5 E5 S5 R5 V5
 * states: hollow typographic tag (surface · on-accent) · contrast: pass
 */
import { memo } from 'react'
import type { AreaStatus } from '@/types/parking'

const STATUS_STYLE: Record<AreaStatus, string> = {
  Tersedia: 'border-[var(--color-ok)]/35 text-[var(--color-ok)]',
  'Hampir Penuh': 'border-[var(--color-warn)]/40 text-[var(--color-warn)]',
  Penuh: 'border-[var(--color-full)]/40 text-[var(--color-full)]',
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
      className={`inline-flex shrink-0 items-center rounded-[6px] border px-2 py-0.5 text-[10px] leading-snug font-bold tracking-[0.06em] uppercase whitespace-nowrap ${
        tone === 'on-accent'
          ? 'border-[var(--color-accent-ink)]/45 bg-[var(--color-ink)]/14 text-[var(--color-accent-ink)]'
          : STATUS_STYLE[status]
      }`}
    >
      {status}
    </span>
  )
})
