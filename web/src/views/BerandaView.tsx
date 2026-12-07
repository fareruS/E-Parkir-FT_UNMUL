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
import { GlassButton } from '@/components/liquid-glass'
import { useApp } from '@/context/AppContext'
import { filterAreasByVehicle, summarizeCapacity } from '@/lib/parking-core'
import type { VehicleFilter } from '@/types/parking'

const FILTERS: readonly { id: VehicleFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'motor', label: 'Motor' },
  { id: 'mobil', label: 'Mobil' },
]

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
    <div className="px-4 pt-5 pb-32">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[var(--color-ink-2)]">
            {user?.name ?? 'Mahasiswa FT'} ·{' '}
            <span className="tnum">{user?.nim ?? '—'}</span>
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)]">
            Beranda Parkir
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <GlassButton
            size="md"
            icon
            aria-label="Segarkan ketersediaan slot"
            onClick={() => void refreshAreas()}
            className="h-11 w-11 !px-0"
          >
            <HugeiconsIcon
              icon={RefreshIcon}
              size={18}
              strokeWidth={2}
              className={syncStatus === 'loading' ? 'animate-spin' : undefined}
            />
          </GlassButton>
          <QuickPrefsPopover />
        </div>
      </header>

      {/* Stat-Led Hero (Hallmark 04) */}
      <section
        aria-label="Ringkasan kapasitas parkir"
        className="mt-6 border-y border-[var(--color-rule)] py-5"
      >
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <span className="tnum text-[3.5rem] font-extrabold leading-none tracking-[-0.04em] text-[var(--color-ink)]">
              {summary.available}
            </span>
            <span className="tnum text-sm font-medium text-[var(--color-ink-2)]">
              / {summary.total} slot
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-ink-2)] whitespace-nowrap">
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

        <h2 className="mt-2.5 text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--color-ink)]">
          Slot parkir tersedia saat ini di Fakultas Teknik UNMUL.
        </h2>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-2)]">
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

      {/* Vehicle Filter Pills */}
      <div
        role="group"
        aria-label="Filter jenis kendaraan"
        className="mt-5 flex items-center gap-2"
      >
        {FILTERS.map((item) => {
          const active = activeFilter === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilterOverride(item.id)}
              className={`min-h-[44px] cursor-pointer rounded-full border px-4 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                active
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                  : 'border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {/* Parking Areas List */}
      <section aria-label="Daftar area parkir" className="mt-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-base font-bold tracking-[-0.02em] text-[var(--color-ink)]">
            Zona Parkir Kampus
          </h2>
          <span className="tnum text-xs text-[var(--color-ink-2)]">
            {filteredAreas.length} area
          </span>
        </div>

        <div className="flex flex-col gap-3">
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
                className="rounded-[20px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                      <HugeiconsIcon icon={IconComp} size={20} strokeWidth={1.9} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-[15px] font-bold text-[var(--color-ink)]">
                        {area.shortName}
                      </h3>
                      <p className="truncate text-xs text-[var(--color-ink-2)]">
                        {area.blockLabel}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={area.status} />
                </div>

                {/* Capacity Bar */}
                <div className="mt-3.5">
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
                    className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-paper-2)]"
                  >
                    <div
                      className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-300 ease-[var(--ease-out)]"
                      style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenMap(area.id)}
                    className="min-h-[40px] cursor-pointer text-xs font-semibold text-[var(--color-complement)] whitespace-nowrap hover:underline"
                  >
                    Lihat di Peta
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectArea(area.id)}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-full bg-[var(--color-paper-2)] px-3.5 text-xs font-bold text-[var(--color-ink)] whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)]"
                  >
                    <span>Detail Slot</span>
                    <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={2.2} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
})
