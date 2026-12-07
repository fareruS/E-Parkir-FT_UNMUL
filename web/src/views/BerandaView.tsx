import { memo, useMemo, useState } from 'react'
import {
  ArrowRight01Icon,
  Car01Icon,
  Motorbike01Icon,
  ParkingAreaSquareIcon,
  RefreshIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { QuickPrefsPopover } from '@/components/QuickPrefsPopover'
import { BerandaSkeleton } from '@/components/Skeleton'
import { StatusBadge } from '@/components/StatusBadge'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassTabs,
} from '@/components/liquid-glass'
import { useApp } from '@/context/AppContext'
import {
  filterAreasByVehicle,
  pickRecommendedArea,
  sortAreasByAvailability,
} from '@/lib/parking-core'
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
  const sortedAreas = useMemo(
    () => sortAreasByAvailability(filteredAreas),
    [filteredAreas],
  )
  const recommendedArea = useMemo(
    () => pickRecommendedArea(filteredAreas),
    [filteredAreas],
  )
  const otherAreas = useMemo(
    () =>
      recommendedArea
        ? sortedAreas.filter((a) => a.id !== recommendedArea.id)
        : sortedAreas,
    [sortedAreas, recommendedArea],
  )

  const recommendedPct =
    recommendedArea && recommendedArea.totalSlots > 0
      ? Math.round(
          (recommendedArea.availableSlots / recommendedArea.totalSlots) * 100,
        )
      : 0

  return (
    <div className="px-5 pt-6 pb-36 sm:px-8 sm:pt-10">
      <header>
        <div className="flex h-11 items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
              <HugeiconsIcon
                icon={ParkingAreaSquareIcon}
                size={15}
                strokeWidth={2.1}
              />
            </span>
            <span className="text-xs font-bold tracking-[-0.01em] text-[var(--color-ink)] whitespace-nowrap">
              E-Parkir
            </span>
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
        </div>

        <div className="mt-4">
          <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.75rem]">
            Beranda Parkir
          </h1>
          <p className="mt-1 text-xs font-medium text-[var(--color-ink-2)]">
            {user?.name ?? 'Mahasiswa FT'} ·{' '}
            <span className="tnum">{user?.nim ?? '—'}</span>
          </p>
        </div>
      </header>

      {/* Top-to-bottom filter -> Rekomendasi -> Zona Lainnya */}
      <div className="mt-5">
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

      {syncStatus === 'loading' ? (
        <BerandaSkeleton />
      ) : (
        <>
      {/* Rekomendasi Parkir Hero Card */}
      <section aria-label="Rekomendasi parkir terbaik" className="mt-5">
        <article
          className={`rounded-[26px] border p-5 shadow-[var(--shadow-card)] sm:p-6 ${
            recommendedArea
              ? 'border-[var(--color-accent-hover)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
              : 'border-[var(--color-rule)] bg-[var(--color-surface)]'
          }`}
        >
          {recommendedArea ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-accent-ink)]/85">
                  Rekomendasi Terbaik
                </span>
                <StatusBadge status={recommendedArea.status} />
              </div>

              <h2 className="mt-2.5 text-xl font-extrabold tracking-[-0.02em] text-[var(--color-accent-ink)] sm:text-2xl">
                {recommendedArea.shortName}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--color-accent-ink)]/80">
                {recommendedArea.entryLabel}
              </p>

              <div className="mt-5 flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  <span className="tnum text-[3.25rem] font-extrabold leading-none tracking-[-0.04em] text-[var(--color-accent-ink)] sm:text-[3.75rem]">
                    {recommendedArea.availableSlots}
                  </span>
                  <span className="tnum text-sm font-medium text-[var(--color-accent-ink)]/80">
                    / {recommendedArea.totalSlots} slot kosong
                  </span>
                </div>
                <span className="tnum text-xs font-semibold text-[var(--color-accent-ink)]/85">
                  {recommendedPct}% luang
                </span>
              </div>

              <div
                aria-hidden="true"
                className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--color-accent-ink)]/22"
              >
                <div
                  className="h-full rounded-full bg-[var(--color-accent-ink)] transition-[width] duration-300 ease-[var(--ease-out)]"
                  style={{ width: `${recommendedPct}%` }}
                />
              </div>

              <p className="tnum mt-3 text-[11px] text-[var(--color-accent-ink)]/75">
                Pembaruan {lastUpdated}
              </p>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenMap(recommendedArea.id)}
                  className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center rounded-full border border-[var(--color-accent-ink)]/30 bg-[var(--color-accent-ink)]/12 px-4 text-xs font-semibold text-[var(--color-accent-ink)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-accent-ink)]/20"
                >
                  Lihat di Peta
                </button>
                <button
                  type="button"
                  onClick={() => onSelectArea(recommendedArea.id)}
                  className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-[var(--color-accent-ink)] px-4 text-xs font-bold text-[var(--color-accent)] transition-opacity duration-200 ease-[var(--ease-out)] hover:opacity-90"
                >
                  <span>Detail Slot</span>
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={14}
                    strokeWidth={2.2}
                  />
                </button>
              </div>
            </>
          ) : (
            <div className="py-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-full)]">
                Kapasitas Penuh
              </span>
              <h2 className="mt-2 text-xl font-extrabold tracking-[-0.02em] text-[var(--color-ink)]">
                Semua zona sedang penuh
              </h2>
              <p className="tnum mt-1.5 text-xs text-[var(--color-ink-2)]">
                Pembaruan {lastUpdated}
              </p>
              <button
                type="button"
                onClick={() => onOpenMap(filteredAreas[0]?.id ?? 'gedung-c-motor')}
                className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full bg-[var(--color-accent)] px-5 text-xs font-bold text-[var(--color-accent-ink)] transition-opacity duration-200 ease-[var(--ease-out)] hover:opacity-90"
              >
                Buka Peta Kampus
              </button>
            </div>
          )}
        </article>
      </section>

      {/* Remaining Parking Areas List */}
      <section aria-label="Zona parkir lainnya" className="mt-8">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-base font-bold tracking-[-0.02em] text-[var(--color-ink)]">
            Zona Lainnya
          </h2>
          <span className="tnum text-xs text-[var(--color-ink-2)]">
            {otherAreas.length} area
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {otherAreas.map((area) => {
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

                <div className="mt-5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenMap(area.id)}
                    className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)]"
                  >
                    Lihat di Peta
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectArea(area.id)}
                    className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-[var(--color-accent-soft)] px-4 text-xs font-bold text-[var(--color-accent)] transition-opacity duration-200 ease-[var(--ease-out)] hover:opacity-90"
                  >
                    <span>Detail Slot</span>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={14}
                      strokeWidth={2.2}
                    />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>
        </>
      )}
    </div>
  )
})
