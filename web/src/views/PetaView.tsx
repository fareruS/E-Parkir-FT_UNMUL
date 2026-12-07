import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ChartBarLineIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { CampusMap } from '@/components/CampusMap'
import { StatusBadge } from '@/components/StatusBadge'
import { GlassTabs } from '@/components/liquid-glass'
import { GlassLens } from '@/components/liquid-glass/glass-lens'
import { useApp } from '@/context/AppContext'
import { filterAreasByVehicle } from '@/lib/parking-core'
import type { MapMode, VehicleFilter } from '@/types/parking'

const VEHICLE_FILTERS = [
  { value: 'all' as VehicleFilter, label: 'Semua' },
  { value: 'motor' as VehicleFilter, label: 'Motor' },
  { value: 'mobil' as VehicleFilter, label: 'Mobil' },
] as const

export function PetaView({
  onSelectAreaDetail,
  onOpenAreaTrend,
}: {
  onSelectAreaDetail: (areaId: string) => void
  onOpenAreaTrend: (areaId: string) => void
}) {
  const {
    areas,
    mapMode,
    setMapMode,
    selectedMapAreaId,
    setSelectedMapAreaId,
    defaultVehicle,
  } = useApp()

  const [vehicleFilter, setVehicleFilter] = useState<VehicleFilter>(defaultVehicle)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    startTime: number
    locked: 'x' | 'y' | null
  } | null>(null)

  const visibleAreas = useMemo(() => {
    const list = filterAreasByVehicle(areas, vehicleFilter)
    return list.length > 0 ? list : areas
  }, [areas, vehicleFilter])

  const foundIndex = visibleAreas.findIndex((a) => a.id === selectedMapAreaId)
  const activeIndex = foundIndex >= 0 ? foundIndex : 0
  const selectedArea = visibleAreas[activeIndex] ?? visibleAreas[0]

  useEffect(() => {
    if (visibleAreas.length > 0 && foundIndex < 0) {
      setSelectedMapAreaId(visibleAreas[0].id)
    }
  }, [visibleAreas, foundIndex, setSelectedMapAreaId])

  const goToIndex = (nextIdx: number) => {
    if (visibleAreas.length === 0) return
    const clamped = Math.max(0, Math.min(visibleAreas.length - 1, nextIdx))
    const target = visibleAreas[clamped]
    if (target) setSelectedMapAreaId(target.id)
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      locked: null,
    }
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY

    if (!drag.locked) {
      if (Math.hypot(dx, dy) < 6) return
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.locked = 'y'
        dragRef.current = null
        return
      }
      drag.locked = 'x'
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {}
      setIsDragging(true)
    }

    const atStart = activeIndex === 0 && dx > 0
    const atEnd = activeIndex === visibleAreas.length - 1 && dx < 0
    setDragOffset(atStart || atEnd ? dx * 0.32 : dx)
  }

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const dx = e.clientX - drag.startX
    const elapsed = Math.max(1, performance.now() - drag.startTime)
    const velocity = dx / elapsed

    if (drag.locked === 'x') {
      if (dx < -48 || (dx < -20 && velocity < -0.35)) {
        goToIndex(activeIndex + 1)
      } else if (dx > 48 || (dx > 20 && velocity > 0.35)) {
        goToIndex(activeIndex - 1)
      }
    }

    dragRef.current = null
    setIsDragging(false)
    setDragOffset(0)
  }

  const handleCarouselKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goToIndex(activeIndex - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goToIndex(activeIndex + 1)
    }
  }

  return (
    <div className="px-5 pt-8 pb-36 sm:px-8 sm:pt-12">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--color-ink-2)]">
            Fakultas Teknik · Jl. Sambaliung
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.75rem]">
            Peta Kampus
          </h1>
        </div>

        {/* 2D / 3D Liquid Glass Segmented Switch */}
        <div className="shrink-0 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-1">
          <SegmentedControl<MapMode>
            aria-label="Mode proyeksi peta"
            value={mapMode}
            onValueChange={(next) => {
              if (next) setMapMode(next)
            }}
            data-glass-host=""
            className="relative isolate grid grid-cols-2 items-center"
          >
            <GlassLens value={mapMode} />
            {(['2d', '3d'] as const).map((mode) => {
              const active = mapMode === mode
              return (
                <SegmentedControlItem
                  key={mode}
                  value={mode}
                  className={`relative flex min-h-[38px] min-w-[48px] cursor-pointer items-center justify-center rounded-full px-3 text-xs font-bold uppercase whitespace-nowrap outline-none ${
                    active
                      ? 'text-[var(--color-accent)]'
                      : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {active && (
                    <span
                      data-glass-highlight=""
                      className="absolute inset-0 rounded-full bg-[var(--color-surface)] [[data-glass-moving]_&]:opacity-0"
                    />
                  )}
                  <span className="relative z-20">{mode}</span>
                </SegmentedControlItem>
              )
            })}
          </SegmentedControl>
        </div>
      </header>

      <div className="mt-6">
        <GlassTabs<VehicleFilter>
          aria-label="Filter kendaraan di peta"
          size="md"
          value={vehicleFilter}
          onValueChange={setVehicleFilter}
          options={VEHICLE_FILTERS}
          highlightClassName="bg-[var(--color-surface)]"
          className="border border-[var(--color-rule)] bg-[var(--color-paper-2)]"
        />
      </div>

      <div className="mt-6">
        <CampusMap
          areas={areas}
          selectedAreaId={selectedArea.id}
          onSelectArea={setSelectedMapAreaId}
          vehicleFilter={vehicleFilter}
          mapMode={mapMode}
        />
      </div>

      {/* Swipeable Zone Dock Carousel */}
      <section
        aria-label="Zona terpilih"
        tabIndex={0}
        onKeyDown={handleCarouselKeyDown}
        className="mt-6 outline-none"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[var(--color-ink-2)]">
            Geser untuk cari zona ·{' '}
            <span className="tnum font-semibold text-[var(--color-ink)]">
              {activeIndex + 1}/{visibleAreas.length}
            </span>
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goToIndex(activeIndex - 1)}
              disabled={activeIndex <= 0}
              aria-label="Zona sebelumnya"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-ink)] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--color-paper-2)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} size={15} strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={() => goToIndex(activeIndex + 1)}
              disabled={activeIndex >= visibleAreas.length - 1}
              aria-label="Zona berikutnya"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-ink)] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--color-paper-2)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <HugeiconsIcon icon={ArrowRight01Icon} size={15} strokeWidth={2.2} />
            </button>
          </div>
        </div>

        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="mt-2.5 cursor-grab touch-pan-y select-none overflow-hidden rounded-[26px] border border-[var(--color-rule)] shadow-[var(--shadow-card)] active:cursor-grabbing"
        >
          <div
            className="flex will-change-transform"
            style={{
              transform: `translate3d(calc(${-activeIndex * 100}% + ${dragOffset}px), 0, 0)`,
              transition: isDragging
                ? 'none'
                : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {visibleAreas.map((area) => {
              const areaPct =
                area.totalSlots > 0
                  ? Math.round((area.availableSlots / area.totalSlots) * 100)
                  : 0
              return (
                <article
                  key={area.id}
                  className="w-full shrink-0 bg-[var(--color-surface)] p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-[var(--color-ink)]">
                        {area.shortName}
                      </h2>
                      <p className="mt-1 truncate text-xs text-[var(--color-ink-2)]">
                        {area.entryLabel}
                      </p>
                    </div>
                    <StatusBadge status={area.status} />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-2 text-xs">
                    <span className="text-[var(--color-ink-2)]">
                      Kapasitas tersisa{' '}
                      <strong className="tnum font-bold text-[var(--color-ink)]">
                        {area.availableSlots}
                      </strong>{' '}
                      / <span className="tnum">{area.totalSlots}</span> slot
                    </span>
                    <span className="tnum font-semibold text-[var(--color-ink)]">
                      {areaPct}% luang
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-paper-2)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-300 ease-[var(--ease-out)]"
                      style={{ width: `${areaPct}%` }}
                    />
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenAreaTrend(area.id)}
                      className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)]"
                    >
                      <HugeiconsIcon icon={ChartBarLineIcon} size={15} />
                      <span>Jam Sibuk</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectAreaDetail(area.id)}
                      className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--color-accent)] px-4 text-xs font-bold text-[var(--color-accent-ink)] transition-opacity duration-200 ease-[var(--ease-out)] hover:opacity-90"
                    >
                      <span>Lihat Slot</span>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={15} strokeWidth={2.2} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-1.5" role="tablist" aria-label="Indikator zona parkir">
          {visibleAreas.map((area, idx) => {
            const active = idx === activeIndex
            return (
              <button
                key={area.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Pilih ${area.shortName}`}
                onClick={() => goToIndex(idx)}
                className={`h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  active
                    ? 'w-5 bg-[var(--color-accent)]'
                    : 'w-1.5 bg-[var(--color-rule)] hover:bg-[var(--color-ink-3)]'
                }`}
              />
            )
          })}
        </div>
      </section>
    </div>
  )
}
