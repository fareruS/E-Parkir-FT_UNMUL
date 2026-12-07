import { useEffect, useState } from 'react'
import {
  ArrowLeft01Icon,
  ChartBarLineIcon,
  CheckmarkCircle02Icon,
  Location01Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { LotMapView } from '@/components/LotMapView'
import { SlotGridView } from '@/components/SlotGridView'
import { StatusBadge } from '@/components/StatusBadge'
import { GlassButton, GlassCard } from '@/components/liquid-glass'
import { useApp } from '@/context/AppContext'
import { getLotLayout } from '@/data/lotLayouts'
import { eparkirApi } from '@/services/api'
import type { BlockSlot, ParkingArea } from '@/types/parking'

export function AreaDetailView({
  areaId,
  onBack,
  onOpenTrend,
}: {
  areaId: string
  onBack: () => void
  onOpenTrend: (areaId: string) => void
}) {
  const { areas } = useApp()
  const baseArea = areas.find((a) => a.id === areaId) ?? areas[0]
  const [detailArea, setDetailArea] = useState<ParkingArea | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<BlockSlot | null>(null)

  useEffect(() => {
    let active = true
    setSelectedSlot(null)
    eparkirApi
      .fetchAreaDetail(baseArea.id)
      .then((res) => {
        if (active) setDetailArea(res)
      })
      .catch(() => {
        if (active) setDetailArea(null)
      })
    return () => {
      active = false
    }
  }, [baseArea.id])

  const area = detailArea ?? baseArea
  const layout = getLotLayout(area.id)
  const pct =
    area.totalSlots > 0
      ? Math.round((area.availableSlots / area.totalSlots) * 100)
      : 0

  return (
    <div className="px-4 pt-5 pb-16">
      <header className="flex items-center justify-between gap-3">
        <GlassButton
          size="md"
          onClick={onBack}
          aria-label="Kembali"
          className="h-11 gap-1.5 px-3.5 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={2.2} />
          <span>Kembali</span>
        </GlassButton>

        <StatusBadge status={area.status} />
      </header>

      {/* Workbench Stat Header */}
      <section className="mt-5 border-b border-[var(--color-rule)] pb-5">
        <p className="text-xs font-medium text-[var(--color-ink-2)]">
          {area.blockLabel}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)]">
          {area.shortName}
        </h1>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="tnum text-4xl font-extrabold text-[var(--color-ink)]">
              {area.availableSlots}
            </span>
            <span className="tnum text-sm text-[var(--color-ink-2)]">
              / {area.totalSlots} slot kosong ({pct}%)
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenTrend(area.id)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap hover:bg-[var(--color-paper-2)]"
          >
            <HugeiconsIcon icon={ChartBarLineIcon} size={14} />
            <span>Pola Jam Sibuk</span>
          </button>
        </div>

        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--color-ink-2)]">
          <HugeiconsIcon
            icon={Location01Icon}
            size={14}
            className="text-[var(--color-accent)]"
          />
          <span>Akses masuk: {area.entryLabel}</span>
        </p>
      </section>

      {/* Selected Slot Inspector */}
      {selectedSlot && (
        <GlassCard
          blur={6}
          tint={0.88}
          className="mt-4 flex items-center justify-between gap-3 rounded-[18px] border border-[var(--color-rule)] p-3.5 shadow-[var(--shadow-card)]"
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-[10px] text-xs font-bold tnum ${
                selectedSlot.occupied
                  ? 'bg-[var(--color-full-bg)] text-[var(--color-full)]'
                  : 'bg-[var(--color-ok-bg)] text-[var(--color-ok)]'
              }`}
            >
              {selectedSlot.code}
            </div>
            <div>
              <p className="text-xs font-bold text-[var(--color-ink)]">
                Slot {selectedSlot.code} —{' '}
                {selectedSlot.occupied ? 'Sedang Terisi' : 'Tersedia untuk Parkir'}
              </p>
              <p className="text-[11px] text-[var(--color-ink-2)]">
                {area.entryLabel}
              </p>
            </div>
          </div>
          {!selectedSlot.occupied && (
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              size={18}
              className="shrink-0 text-[var(--color-ok)]"
            />
          )}
        </GlassCard>
      )}

      {/* Spatial Lot Layout if mapped */}
      {layout && (
        <div className="mt-4">
          <LotMapView
            layout={layout}
            slots={area.slots}
            selectedSlotCode={selectedSlot?.code}
            onSelectSlot={setSelectedSlot}
          />
        </div>
      )}

      {/* Full Row A-D Slot Grid */}
      <div className="mt-4">
        <SlotGridView
          slots={area.slots}
          selectedSlotCode={selectedSlot?.code}
          onSelectSlot={setSelectedSlot}
        />
      </div>
    </div>
  )
}
