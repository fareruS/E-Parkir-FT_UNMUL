import { resolveLayoutSlots, type LotLayout } from '@/lib/parking-core'
import type { BlockSlot } from '@/types/parking'

export function LotMapView({
  layout,
  slots,
  selectedSlotCode,
  onSelectSlot,
}: {
  layout: LotLayout
  slots: BlockSlot[]
  selectedSlotCode?: string
  onSelectSlot: (slot: BlockSlot) => void
}) {
  const resolved = resolveLayoutSlots(layout, slots)

  return (
    <div className="rounded-[20px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-3.5 shadow-[var(--shadow-card)]">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[var(--color-ink)]">
          Denah Blok — {layout.label}
        </p>
        <span className="text-[11px] font-medium text-[var(--color-ink-2)]">
          Ketuk slot
        </span>
      </div>

      <div
        className="relative w-full overflow-hidden rounded-[14px] border border-[var(--color-rule-soft)] bg-[var(--color-map-ground)]"
        style={{ aspectRatio: String(layout.aspectRatio) }}
      >
        {/* Central driving aisle */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[6%] top-[47%] h-[8%] border-y border-dashed border-[var(--color-rule)] bg-[var(--color-map-road)]/70"
        />

        {resolved.map(({ layout: box, slot }) => {
          const selected = selectedSlotCode === slot.code
          return (
            <button
              key={slot.code}
              type="button"
              onClick={() => onSelectSlot(slot)}
              aria-pressed={selected}
              aria-label={`Slot ${slot.code}: ${slot.occupied ? 'Terisi' : 'Kosong'}`}
              style={{
                left: `${box.x}%`,
                top: `${box.y}%`,
                width: `${box.w}%`,
                height: `${box.h}%`,
                transform: box.rotation ? `rotate(${box.rotation}deg)` : undefined,
              }}
              className={`tnum absolute flex cursor-pointer items-center justify-center rounded-[10px] border text-xs font-bold transition-colors duration-150 ${
                selected
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                  : slot.occupied
                    ? 'border-[var(--color-full)]/40 bg-[var(--color-full-bg)] text-[var(--color-full)]'
                    : 'border-[var(--color-ok)]/50 bg-[var(--color-ok-bg)] text-[var(--color-ok)] hover:border-[var(--color-ok)]'
              }`}
            >
              {slot.code}
            </button>
          )
        })}
      </div>
    </div>
  )
}
