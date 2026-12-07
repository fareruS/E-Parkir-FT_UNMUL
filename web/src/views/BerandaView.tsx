import { memo, useMemo, useState } from 'react'
import {
  ArrowRight01Icon,
  Car01Icon,
  Motorbike01Icon,
  RefreshIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { QuickPrefsPopover } from '@/components/QuickPrefsPopover'
import { StatusBadge } from '@/components/StatusBadge'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassTabs,
} from '@/components/liquid-glass'
import { useApp } from '@/context/AppContext'
import { filterAreasByVehicle, summarizeCapacity } from '@/lib/parking-core'
import type { VehicleFilter } from '@/types/parking'

const FILTERS = [
  { value: 'all' as VehicleFilter, label: 'Semua' },
  { value: 'motor' as VehicleFilter, label: 'Motor' },
  { value: 'mobil' as VehicleFilter, label: 'Mobil' },
] as const

export const BerandaView = memo(function BerandaView({
  onSelectArea,
  onOpenMap,
}: {
  onSelectArea: (areaId: string) => void
  onOpenMap: (areaId: string) => void
}) {
  const {
    user,
    areas,
    lastUpdated,
    syncStatus,
    defaultVehicle,
    refreshAreas,
  } = useApp()

  const [filterOverride, setFilterOverride] = useState<VehicleFilter | null>(null)
  const activeFilter = filterOverride ?? defaultVehicle

  const filteredAreas = useMemo(
    () => filterAreasByVehicle(areas, activeFilter),
    [areas, activeFilter],
  )
  const summary = useMemo(
    () => summarizeCapacity(filteredAreas),
    [filteredAreas],
  )

  const syncLabel =
    syncStatus === 'live'
      ? 'Live API'
      : syncStatus === 'loading'
        ? 'Menyegarkan...'
        : 'Data tersimpan'

  return (
    <div className="px-5 pt-8 pb-36 sm:px-8 sm:pt-12">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[var(--color-ink-2)]">
            {user?.name ?? 'Mahasiswa FT'} ·{' '}
            <span className="tnum">{user?.nim ?? '—'}</span>
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.75rem]">
            Beranda Parkir
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <GlassButtonGroup aria-label="Aksi cepat" material="clear" size="md">
            <GlassButtonGroupItem
              reveal="Segarkan"
              aria-label="Segarkan ketersediaan slot"
              onClick={() => void refreshAreas()}
            >
              <HugeiconsIcon
                icon={RefreshIcon}
                size={18}
                strokeWidth={2}
                className={syncStatus === 'loading' ? 'animate-spin' : undefined}
              />
            </GlassButtonGroupItem>
          </GlassButtonGroup>
          <QuickPrefsPopover />
        </div>
      </header>

      {/* Stat-Led Hero (Hallmark 04) */}
      <section
        aria-label="Ringkasan kapasitas parkir"
        className="mt-8 border-b border-[var(--color-rule-soft)] pb-8"
      >
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <span className="tnum text-[3.75rem] font-extrabold leading-none tracking-[-0.04em] text-[var(--color-ink)] sm:text-[4.25rem]">
              {summary.available}
            </span>
            <span className="tnum text-sm font-medium text-[var(--color-ink-2)]">
              / {summary.total} slot
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--color-ink-2)] whitespace-nowrap">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                syncStatus === 'live'
                  ? 'bg-[var(--color-ok)]'
                  : 'bg-[var(--color-accent)]'
              }`}
            />
            {syncLabel}
          </span>
        </div>

        <h2 className="mt-3.5 text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--color-ink)]">
          Slot parkir tersedia saat ini di Fakultas Teknik UNMUL.
        </h2>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-2)]">
          <span>
            <strong className="tnum font-semibold text-[var(--color-ink)]">
              {summary.openAreas}
            </strong>{' '}
            dari {filteredAreas.length} zona masih terbuka · Keterisian{' '}
            <strong className="tnum font-semibold text-[var(--color-ink)]">
              {summary.occupancyPct}%
            </strong>
          </span>
          <span className="tnum text-[11px]">Pembaruan {lastUpdated}</span>
        </div>
      </section>

      {/* Liquid Glass Lens Vehicle Filter Tabs */}
      <div className="mt-7">
        <GlassTabs<VehicleFilter>
          aria-label="Filter jenis kendaraan"
          size="md"
          value={activeFilter}
          onValueChange={setFilterOverride}
          options={FILTERS}
          highlightClassName="bg-[var(--color-surface)]"
          className="border border-[var(--color-rule)] bg-[var(--color-paper-2)]"
        />
      </div>

      {/* Parking Areas List */}
      <section aria-label="Daftar area parkir" className="mt-9">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-base font-bold tracking-[-0.02em] text-[var(--color-ink)]">
            Zona Parkir Kampus
          </h2>
          <span className="tnum text-xs text-[var(--color-ink-2)]">
            {filteredAreas.length} area
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {filteredAreas.map((area) => {
            const pct =
              area.totalSlots > 0
                ? Math.round((area.availableSlots / area.totalSlots) * 100)
                : 0
            const IconComp =
              area.vehicle === 'motor' ? Motorbike01Icon : Car01Icon

            return (
              <article
                key={area.id}
                className="rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                      <HugeiconsIcon icon={IconComp} size={20} strokeWidth={1.9} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-[15px] font-bold text-[var(--color-ink)]">
                        {area.shortName}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-[var(--color-ink-2)]">
                        {area.blockLabel}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={area.status} />
                </div>

                {/* Capacity Bar */}
                <div className="mt-5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-[var(--color-ink-2)]">
                      Tersisa{' '}
                      <strong className="tnum font-bold text-[var(--color-ink)]">
                        {area.availableSlots}
                      </strong>{' '}
                      dari{' '}
                      <span className="tnum">{area.totalSlots}</span> slot
                    </span>
                    <span className="tnum font-semibold text-[var(--color-ink-2)]">
                      {pct}% luang
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-paper-2)]"
                  >
                    <div
                      className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-300 ease-[var(--ease-out)]"
                      style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <GlassButtonGroup
                    aria-label={`Aksi ${area.shortName}`}
                    material="clear"
                    size="md"
                    className="w-full"
                  >
                    <GlassButtonGroupItem
                      onClick={() => onOpenMap(area.id)}
                      className="flex-1 text-xs font-semibold text-[var(--color-complement)]"
                    >
                      Lihat di Peta
                    </GlassButtonGroupItem>
                    <GlassButtonGroupSeparator />
                    <GlassButtonGroupItem
                      onClick={() => onSelectArea(area.id)}
                      className="flex-1 gap-1 text-xs font-bold text-[var(--color-accent)]"
                    >
                      <span>Detail Slot</span>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={2.2} />
                    </GlassButtonGroupItem>
                  </GlassButtonGroup>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
})
