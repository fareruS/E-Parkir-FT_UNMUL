import type { BlockSlot } from '@/types/parking'

export function SlotGridView({
  slots,
  selectedSlotCode,
  onSelectSlot,
}: {
  slots: BlockSlot[]
  selectedSlotCode?: string
  onSelectSlot: (slot: BlockSlot) => void
}) {
  return (
    <div className="rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-[var(--color-ink)]">
          Peta Grid Slot (Baris A–D)
        </p>
        <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--color-ink-2)]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[var(--color-ok)]" />
            Kosong
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[var(--color-full)]" />
            Terisi
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-2.5">
        {slots.map((slot) => {
          const selected = selectedSlotCode === slot.code
          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => onSelectSlot(slot)}
              aria-pressed={selected}
              aria-label={`Slot ${slot.code}, ${slot.occupied ? 'Terisi' : 'Kosong'}`}
              className={`tnum flex min-h-[44px] cursor-pointer items-center justify-center rounded-[11px] border text-xs font-bold transition-colors duration-150 ${
                selected
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                  : slot.occupied
                    ? 'border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-3)]'
                    : 'border-[var(--color-ok)]/40 bg-[var(--color-ok-bg)] text-[var(--color-ok)] hover:border-[var(--color-ok)]'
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
