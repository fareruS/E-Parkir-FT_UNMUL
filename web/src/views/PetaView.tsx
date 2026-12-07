import { useState } from 'react'
import { ArrowRight01Icon, ChartBarLineIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { CampusMap } from '@/components/CampusMap'
import { StatusBadge } from '@/components/StatusBadge'
import { GlassTabs } from '@/components/liquid-glass'
import { GlassLens } from '@/components/liquid-glass/glass-lens'
import { useApp } from '@/context/AppContext'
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

  const selectedArea =
    areas.find((a) => a.id === selectedMapAreaId) ?? areas[0]

  const ratioPct =
    selectedArea && selectedArea.totalSlots > 0
      ? Math.round((selectedArea.availableSlots / selectedArea.totalSlots) * 100)
      : 0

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

      {/* Selected Zone Dock Card */}
      <section
        aria-label="Zona terpilih"
        className="mt-6 rounded-[26px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[var(--color-ink)]">
              {selectedArea.shortName}
            </h2>
            <p className="mt-1 truncate text-xs text-[var(--color-ink-2)]">
              {selectedArea.entryLabel}
            </p>
          </div>
          <StatusBadge status={selectedArea.status} />
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2 text-xs">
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

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-paper-2)]">
          <div
            className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-300 ease-[var(--ease-out)]"
            style={{ width: `${ratioPct}%` }}
          />
        </div>

        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenAreaTrend(selectedArea.id)}
            className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)]"
          >
            <HugeiconsIcon icon={ChartBarLineIcon} size={15} />
            <span>Jam Sibuk</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectAreaDetail(selectedArea.id)}
            className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--color-accent)] px-4 text-xs font-bold text-[var(--color-accent-ink)] transition-opacity duration-200 ease-[var(--ease-out)] hover:opacity-90"
          >
            <span>Lihat Slot</span>
            <HugeiconsIcon icon={ArrowRight01Icon} size={15} strokeWidth={2.2} />
          </button>
        </div>
      </section>
    </div>
  )
}
