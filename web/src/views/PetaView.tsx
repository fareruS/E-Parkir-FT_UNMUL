import { useState } from 'react'
import { ArrowRight01Icon, ChartBarLineIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { CampusMap } from '@/components/CampusMap'
import { StatusBadge } from '@/components/StatusBadge'
import { GlassCard } from '@/components/liquid-glass'
import { GlassLens } from '@/components/liquid-glass/glass-lens'
import { useApp } from '@/context/AppContext'
import type { MapMode, VehicleFilter } from '@/types/parking'

const VEHICLE_FILTERS: readonly { id: VehicleFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'motor', label: 'Motor' },
  { id: 'mobil', label: 'Mobil' },
]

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

  const selectedArea =
    areas.find((a) => a.id === selectedMapAreaId) ?? areas[0]

  const ratioPct =
    selectedArea && selectedArea.totalSlots > 0
      ? Math.round((selectedArea.availableSlots / selectedArea.totalSlots) * 100)
      : 0

  return (
    <div className="px-4 pt-5 pb-32">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--color-ink-2)]">
            Fakultas Teknik · Jl. Sambaliung
          </p>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)]">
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

      <div
        role="group"
        aria-label="Filter kendaraan di peta"
        className="mt-4 flex items-center gap-2"
      >
        {VEHICLE_FILTERS.map((f) => {
          const active = vehicleFilter === f.id
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setVehicleFilter(f.id)}
              className={`min-h-[40px] cursor-pointer rounded-full border px-3.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                active
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                  : 'border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-ink-2)]'
              }`}
            >
              {f.label}
            </button>
          )
        })}
      </div>

      <div className="mt-4">
        <CampusMap
          areas={areas}
          selectedAreaId={selectedArea.id}
          onSelectArea={setSelectedMapAreaId}
          vehicleFilter={vehicleFilter}
          mapMode={mapMode}
        />
      </div>

      {/* Selected Zone Dock Card */}
      <GlassCard
        blur={6}
        tint={0.84}
        className="mt-4 rounded-[22px] border border-[var(--color-rule)] p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[var(--color-ink)]">
              {selectedArea.shortName}
            </h2>
            <p className="mt-0.5 truncate text-xs text-[var(--color-ink-2)]">
              {selectedArea.entryLabel}
            </p>
          </div>
          <StatusBadge status={selectedArea.status} />
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2 text-xs">
          <span className="text-[var(--color-ink-2)]">
            Kapasitas tersisa{' '}
            <strong className="tnum font-bold text-[var(--color-ink)]">
              {selectedArea.availableSlots}
            </strong>{' '}
            / <span className="tnum">{selectedArea.totalSlots}</span> slot
          </span>
          <span className="tnum font-semibold text-[var(--color-ink)]">
            {ratioPct}% luang
          </span>
        </div>

        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-paper-2)]">
          <div
            className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-300 ease-[var(--ease-out)]"
            style={{ width: `${ratioPct}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onOpenAreaTrend(selectedArea.id)}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap hover:bg-[var(--color-paper-2)]"
          >
            <HugeiconsIcon icon={ChartBarLineIcon} size={15} />
            <span>Jam Sibuk</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectAreaDetail(selectedArea.id)}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--color-accent)] px-3 text-xs font-bold text-[var(--color-accent-ink)] whitespace-nowrap hover:bg-[var(--color-accent-hover)]"
          >
            <span>Lihat Slot</span>
            <HugeiconsIcon icon={ArrowRight01Icon} size={15} strokeWidth={2.2} />
          </button>
        </div>
      </GlassCard>
    </div>
  )
}
