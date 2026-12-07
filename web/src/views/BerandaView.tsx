import { memo, useMemo, useState } from 'react'
import {
  ArrowRight01Icon,
  Car01Icon,
  Clock01Icon,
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
  { value: 'motor' as VehicleFilter, label: 'Motor' },
  { value: 'mobil' as VehicleFilter, label: 'Mobil' },
  { value: 'all' as VehicleFilter, label: 'Semua' },
] as const

export const BerandaView = memo(function BerandaView({
  onSelectArea,
  onOpenMap,
  onOpenTrend,
}: {
  onSelectArea: (areaId: string) => void
  onOpenMap: (areaId: string) => void
  onOpenTrend?: (areaId: string) => void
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

  const displayUserName =
    user?.name && user.name.trim().length > 0 ? user.name.trim() : 'Mahasiswa FT'

  const sectionTitle =
    activeFilter === 'motor'
      ? 'Semua area motor'
      : activeFilter === 'mobil'
        ? 'Semua area mobil'
        : 'Semua area'

  const recommendationSubtitle =
    activeFilter === 'motor'
      ? 'Parkir motor terbaik sekarang'
      : activeFilter === 'mobil'
        ? 'Parkir mobil terbaik sekarang'
        : 'Parkir terbaik sekarang'

  const promoIcon =
    recommendedArea?.vehicle === 'motor'
      ? Motorbike01Icon
      : recommendedArea?.vehicle === 'mobil'
        ? Car01Icon
        : ParkingAreaSquareIcon

  return (
    <div className="px-5 pt-6 pb-36 sm:px-8 sm:pt-10">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[var(--color-ink-2)]">
            Halo, {displayUserName} ·{' '}
            <span className="tnum">{user?.nim ?? '—'}</span>
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.75rem]">
            Parkir FT Unmul
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <GlassButtonGroup aria-label="Aksi cepat" material="clear" size="md">
            <GlassButtonGroupItem
              reveal="Segarkan"
              aria-label="Segarkan ketersediaan slot"
              onClick={() => void refreshAreas(true)}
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
      {/* Rekomendasi Parkir Hero Card ("Saran untuk kamu") */}
      <section aria-label="Rekomendasi parkir terbaik" className="mt-5">
        <article
          className={`rounded-[26px] border p-5 shadow-[var(--shadow-card)] sm:p-6 ${
            recommendedArea
              ? 'border-[var(--color-hero-orange-deep)]/40 bg-[var(--color-hero-orange)] text-[var(--color-accent-ink)]'
              : 'border-[var(--color-rule)] bg-[var(--color-surface)]'
          }`}
        >
          {recommendedArea ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center rounded-full border border-[var(--color-accent-ink)]/25 bg-[var(--color-ink)]/18 px-3 py-1 text-[11px] font-bold tracking-[0.02em] text-[var(--color-accent-ink)]">
                  Saran untuk kamu
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-accent-ink)]/35 bg-[var(--color-accent-ink)]/18 text-[var(--color-accent-ink)]">
                  <HugeiconsIcon icon={promoIcon} size={18} strokeWidth={2} />
                </span>
              </div>

              <p className="mt-3.5 text-xs font-medium text-[var(--color-accent-ink)]/85">
                {recommendationSubtitle}
              </p>
              <h2 className="mt-0.5 text-xl font-extrabold tracking-[-0.02em] text-[var(--color-accent-ink)] sm:text-2xl">
                {recommendedArea.shortName}
              </h2>

              <div className="mt-4 flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2">
                  <span className="tnum text-[3rem] font-extrabold leading-none tracking-[-0.04em] text-[var(--color-accent-ink)] sm:text-[3.5rem]">
                    {recommendedArea.availableSlots}
                  </span>
                  <span className="tnum text-sm font-medium text-[var(--color-accent-ink)]/85">
                    tempat kosong dari {recommendedArea.totalSlots}
                  </span>
                </div>
                <StatusBadge status={recommendedArea.status} tone="on-accent" />
              </div>

              <div
                aria-hidden="true"
                className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[var(--color-accent-ink)]/22"
              >
                <div
                  className="h-full rounded-full bg-[var(--color-accent-ink)] transition-[width] duration-300 ease-[var(--ease-out)]"
                  style={{ width: `${recommendedPct}%` }}
                />
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectArea(recommendedArea.id)}
                  className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center rounded-full border border-[var(--color-accent-ink)]/30 bg-[var(--color-accent-ink)]/14 px-4 text-xs font-semibold text-[var(--color-accent-ink)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-accent-ink)]/22"
                >
                  Detail Slot
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMap(recommendedArea.id)}
                  className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-[var(--color-accent-ink)] px-4 text-xs font-bold text-[var(--color-hero-orange)] transition-opacity duration-200 ease-[var(--ease-out)] hover:opacity-90"
                >
                  <span>Lihat peta</span>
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

      {/* Quick Link to Jam Sibuk */}
      {(recommendedArea || filteredAreas[0]) && onOpenTrend && (
        <button
          type="button"
          onClick={() =>
            onOpenTrend((recommendedArea ?? filteredAreas[0]).id)
          }
          className="mt-4 flex w-full cursor-pointer items-center gap-3 rounded-[20px] border border-[var(--color-rule)] bg-[var(--color-surface)] px-4 py-3 text-left shadow-[var(--shadow-card)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)]/55"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <HugeiconsIcon icon={Clock01Icon} size={18} strokeWidth={2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold text-[var(--color-accent)]">
              Lihat jam sibuk
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-[var(--color-ink-2)]">
              Cek prediksi kepadatan {(recommendedArea ?? filteredAreas[0]).shortName}
            </span>
          </span>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={18}
            strokeWidth={2}
            className="shrink-0 text-[var(--color-ink-2)]"
          />
        </button>
      )}

      {/* Remaining Parking Areas List */}
      <section aria-label="Zona parkir lainnya" className="mt-7">
        <div className="mb-3.5 flex items-baseline justify-between gap-2">
          <h2 className="text-base font-extrabold tracking-[-0.02em] text-[var(--color-ink)]">
            {sectionTitle}
          </h2>
          <span className="tnum text-[11px] font-medium text-[var(--color-ink-2)]">
            Diperbarui {lastUpdated}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {otherAreas.map((area) => {
            const pct =
              area.totalSlots > 0
                ? Math.round((area.availableSlots / area.totalSlots) * 100)
                : 0
            const IconComp =
              area.vehicle === 'motor' ? Motorbike01Icon : Car01Icon
            const isFull = area.status === 'Penuh'

            return (
              <article
                key={area.id}
                className={`rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)] sm:p-5 ${
                  isFull ? 'opacity-65' : ''
                }`}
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
