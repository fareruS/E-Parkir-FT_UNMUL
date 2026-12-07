import { useEffect, useState } from 'react'
import {
  ArrowLeft01Icon,
  CctvCameraIcon,
  ChartBarLineIcon,
  CheckmarkCircle02Icon,
  Location01Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { CctvVisionDialog } from '@/components/CctvVisionDialog'
import { LotMapView } from '@/components/LotMapView'
import { AreaDetailSkeleton } from '@/components/Skeleton'
import { SlotGridView } from '@/components/SlotGridView'
import { StatusBadge } from '@/components/StatusBadge'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '@/components/liquid-glass'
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
  const { areas, lastUpdated } = useApp()
  const baseArea = areas.find((a) => a.id === areaId) ?? areas[0]
  const [detailArea, setDetailArea] = useState<ParkingArea | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<BlockSlot | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(true)
  const [cctvOpen, setCctvOpen] = useState(false)

  useEffect(() => {
    let active = true
    let timer = 0
    const startedAt = Date.now()
    setSelectedSlot(null)
    setLoadingDetail(true)
    eparkirApi
      .fetchAreaDetail(baseArea.id)
      .then((res) => {
        if (active) setDetailArea(res)
      })
      .catch(() => {
        if (active) setDetailArea(null)
      })
      .finally(() => {
        const wait = Math.max(0, 220 - (Date.now() - startedAt))
        timer = window.setTimeout(() => {
          if (active) setLoadingDetail(false)
        }, wait)
      })
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [baseArea.id])

  const area = detailArea ?? baseArea
  const layout = getLotLayout(area.id)
  const pct =
    area.totalSlots > 0
      ? Math.round((area.availableSlots / area.totalSlots) * 100)
      : 0

  return (
    <div className="px-5 pt-8 pb-20 sm:px-8 sm:pt-12">
      <header className="flex items-center justify-between gap-2">
        <GlassButtonGroup aria-label="Navigasi area" material="clear" size="md">
          <GlassButtonGroupItem
            onClick={onBack}
            aria-label="Kembali"
            className="gap-1.5 text-xs font-semibold text-[var(--color-ink)]"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={2.2} />
            <span>Kembali</span>
          </GlassButtonGroupItem>
          <GlassButtonGroupSeparator />
          <GlassButtonGroupItem
            reveal="Jam Sibuk"
            aria-label="Pola Jam Sibuk"
            onClick={() => onOpenTrend(area.id)}
            className="text-[var(--color-accent)]"
          >
            <HugeiconsIcon icon={ChartBarLineIcon} size={16} strokeWidth={2} />
          </GlassButtonGroupItem>
          <GlassButtonGroupSeparator />
          <GlassButtonGroupItem
            reveal="CCTV"
            aria-label="Lihat CCTV Computer Vision"
            onClick={() => setCctvOpen(true)}
            className="text-[var(--color-ink)]"
          >
            <HugeiconsIcon icon={CctvCameraIcon} size={16} strokeWidth={2} />
          </GlassButtonGroupItem>
        </GlassButtonGroup>

        <StatusBadge status={area.status} />
      </header>

      {/* Workbench Stat Header */}
      <section className="mt-8 border-b border-[var(--color-rule-soft)] pb-7">
        <p className="text-xs font-medium text-[var(--color-ink-2)]">
          {area.blockLabel}
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.75rem]">
          {area.shortName}
        </h1>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <span className="tnum text-4xl font-extrabold text-[var(--color-ink)] sm:text-[2.75rem]">
              {area.availableSlots}
            </span>
            <span className="tnum text-sm text-[var(--color-ink-2)]">
              / {area.totalSlots} slot kosong ({pct}%)
            </span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-xs text-[var(--color-ink-2)]">
            <HugeiconsIcon
              icon={Location01Icon}
              size={14}
              className="text-[var(--color-accent)]"
            />
            <span>Akses masuk: {area.entryLabel}</span>
          </p>

          <button
            type="button"
            onClick={() => setCctvOpen(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-ink)] shadow-[var(--shadow-card)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)]"
          >
            <HugeiconsIcon
              icon={CctvCameraIcon}
              size={15}
              strokeWidth={2}
              className="text-[var(--color-accent)]"
            />
            <span>Lihat CCTV (CV)</span>
          </button>
        </div>
      </section>

      {/* Selected Slot Inspector */}
      {selectedSlot && (
        <div className="mt-6 flex items-center justify-between gap-3 rounded-[20px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)] sm:p-5">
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
        </div>
      )}

      {loadingDetail ? (
        <AreaDetailSkeleton />
      ) : (
        <>
          {/* Spatial Lot Layout if mapped */}
          {layout && (
            <div className="mt-6">
              <LotMapView
                layout={layout}
                slots={area.slots}
                selectedSlotCode={selectedSlot?.code}
                onSelectSlot={setSelectedSlot}
              />
            </div>
          )}

          {/* Full Row A-D Slot Grid */}
          <div className="mt-6">
            <SlotGridView
              slots={area.slots}
              selectedSlotCode={selectedSlot?.code}
              onSelectSlot={setSelectedSlot}
            />
          </div>
        </>
      )}
      <CctvVisionDialog
        open={cctvOpen}
        onOpenChange={setCctvOpen}
        area={area}
        lastUpdated={lastUpdated}
      />
    </div>
  )
}
