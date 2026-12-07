import { useEffect, useMemo, useState } from 'react'
import { ArrowDown01Icon, Clock01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu'
import { GlassLens } from '@/components/liquid-glass/glass-lens'
import { TrenChartSkeleton } from '@/components/Skeleton'
import { useApp } from '@/context/AppContext'
import {
  AREA_TRENDS,
  DAYS_OF_WEEK,
  getCurrentWitaTimeContext,
} from '@/data/parkingData'
import { eparkirApi } from '@/services/api'
import type { AreaTrendProfile, DayCode } from '@/types/parking'

export function TrenView() {
  const {
    areas,
    selectedTrendAreaId,
    setSelectedTrendAreaId,
  } = useApp()

  const witaNow = useMemo(() => getCurrentWitaTimeContext(), [])
  const [selectedDay, setSelectedDay] = useState<DayCode>(witaNow.dayCode)
  const [liveTrend, setLiveTrend] = useState<AreaTrendProfile | null>(null)
  const [loadingTrend, setLoadingTrend] = useState(true)

  const selectedArea =
    areas.find((a) => a.id === selectedTrendAreaId) ?? areas[0]

  useEffect(() => {
    let active = true
    let timer = 0
    const startedAt = Date.now()
    setLoadingTrend(true)
    eparkirApi
      .fetchTrends(selectedArea.id)
      .then((res) => {
        if (active && res?.days) setLiveTrend(res)
      })
      .catch(() => {
        if (active) setLiveTrend(null)
      })
      .finally(() => {
        const wait = Math.max(0, 240 - (Date.now() - startedAt))
        timer = window.setTimeout(() => {
          if (active) setLoadingTrend(false)
        }, wait)
      })
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [selectedArea.id])

  const profile = liveTrend ?? AREA_TRENDS[selectedArea.id] ?? AREA_TRENDS['gedung-c-motor']
  const daySeries = profile.days[selectedDay] ?? profile.days.Sen

  const peakPoint = useMemo(
    () =>
      daySeries.reduce(
        (best, item) => (item.pct > best.pct ? item : best),
        daySeries[0],
      ),
    [daySeries],
  )

  return (
    <div className="px-5 pt-8 pb-36 sm:px-8 sm:pt-12">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[var(--color-ink-2)]">
            Pola Okupansi Harian
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.75rem]">
            Jam Sibuk
          </h1>
        </div>
      </header>

      {/* Native Fluid Gooey Liquid Glass Dropdown for Area Selection */}
      <div className="mt-7 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-[var(--color-ink-2)]">
          Zona Dipantau
        </span>
        <GlassDropdownMenu>
          <GlassDropdownMenuTrigger
            aria-label="Pilih area parkir untuk grafik jam sibuk"
            className="min-h-[44px] max-w-[235px] gap-2 px-4 text-xs font-bold text-[var(--color-ink)] whitespace-nowrap"
          >
            <span className="truncate">{selectedArea.shortName}</span>
            <HugeiconsIcon icon={ArrowDown01Icon} size={15} strokeWidth={2.2} />
          </GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent align="end" className="w-[240px]">
            {areas.map((area) => (
              <GlassDropdownMenuItem
                key={area.id}
                onSelect={() => setSelectedTrendAreaId(area.id)}
                className="flex items-center justify-between gap-2 text-xs font-semibold"
              >
                <span className="truncate">{area.shortName}</span>
                <span className="tnum text-[11px] text-[var(--color-ink-2)]">
                  {area.availableSlots}/{area.totalSlots}
                </span>
              </GlassDropdownMenuItem>
            ))}
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
      </div>

      {/* Liquid Glass Lens Day Selector */}
      <div className="mt-5 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-1">
        <SegmentedControl<DayCode>
          aria-label="Pilih hari"
          value={selectedDay}
          onValueChange={(next) => {
            if (next) setSelectedDay(next)
          }}
          data-glass-host=""
          className="relative isolate grid w-full grid-cols-7 items-center gap-0.5"
        >
          <GlassLens value={selectedDay} />
          {DAYS_OF_WEEK.map((d) => {
            const active = selectedDay === d.code
            return (
              <SegmentedControlItem
                key={d.code}
                value={d.code}
                aria-label={d.fullName}
                className={`relative flex min-h-[38px] cursor-pointer items-center justify-center rounded-full text-[11px] font-bold whitespace-nowrap select-none outline-none ${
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
                <span className="relative z-20">{d.code}</span>
              </SegmentedControlItem>
            )
          })}
        </SegmentedControl>
      </div>

      {loadingTrend ? (
        <TrenChartSkeleton />
      ) : (
        <>
      {/* Stat-Led Summary Strip */}
      <section className="mt-7 grid grid-cols-2 gap-4">
        <div className="rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5">
          <p className="text-[11px] font-semibold text-[var(--color-ink-2)]">
            Puncak Terpadat
          </p>
          <p className="tnum mt-2 text-2xl font-extrabold text-[var(--color-ink)]">
            {peakPoint?.pct ?? 0}%
          </p>
          <p className="tnum mt-1 text-xs text-[var(--color-ink-2)]">
            Sekitar pukul {peakPoint?.hour ?? '10.00'} WITA
          </p>
        </div>

        <div className="rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5">
          <p className="text-[11px] font-semibold text-[var(--color-ink-2)]">
            Slot Kosong Saat Ini
          </p>
          <p className="tnum mt-2 text-2xl font-extrabold text-[var(--color-accent)]">
            {selectedArea.availableSlots}
          </p>
          <p className="mt-1 text-xs text-[var(--color-ink-2)]">
            Status: {selectedArea.status}
          </p>
        </div>
      </section>

      {/* Bar Chart */}
      <section
        aria-label="Grafik keterisian per jam"
        className="mt-6 rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--color-ink)]">
            Keterisian 06.00 – 20.00 WITA
          </h2>
          <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--color-ink-2)]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[var(--color-ok)]" />
              Sepi
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[var(--color-warn)]" />
              Sedang
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[var(--color-full)]" />
              Ramai
            </span>
          </div>
        </div>

        <div
          key={`${selectedArea.id}-${selectedDay}`}
          className="mt-6 grid h-[210px] grid-cols-8 items-end gap-2.5 border-b border-[var(--color-rule-soft)] pb-2.5 sm:gap-4"
        >
          {daySeries.map((pt, idx) => {
            const isNow =
              selectedDay === witaNow.dayCode && idx === witaNow.hourIndex
            const barColor =
              pt.level === 'Ramai'
                ? 'bg-[var(--color-full)]'
                : pt.level === 'Sedang'
                  ? 'bg-[var(--color-warn)]'
                  : 'bg-[var(--color-ok)]'

            return (
              <div
                key={pt.hour}
                className="flex h-full flex-col items-center justify-end gap-1.5"
              >
                <span
                  className="tnum chart-label-enter text-[10px] font-semibold text-[var(--color-ink-2)]"
                  style={{ animationDelay: `${idx * 45 + 70}ms` }}
                >
                  {pt.pct}%
                </span>
                <div className="flex h-[150px] w-full items-end justify-center rounded-t-[10px] bg-[var(--color-paper-2)]/70 p-0.5">
                  <div
                    className={`chart-bar-enter w-full rounded-[6px] ${barColor} ${
                      isNow ? 'ring-2 ring-[var(--color-accent)] ring-offset-1 ring-offset-[var(--color-surface)]' : ''
                    }`}
                    style={{
                      height: `${Math.max(8, pt.pct)}%`,
                      animationDelay: `${idx * 45}ms`,
                    }}
                    title={`${pt.hour} WITA — ${pt.pct}% (${pt.level})`}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-2.5 grid grid-cols-8 gap-2.5 text-center sm:gap-4">
          {daySeries.map((pt, idx) => {
            const isNow =
              selectedDay === witaNow.dayCode && idx === witaNow.hourIndex
            return (
              <span
                key={pt.hour}
                className={`tnum text-[11px] font-semibold ${
                  isNow
                    ? 'text-[var(--color-accent)]'
                    : 'text-[var(--color-ink-2)]'
                }`}
              >
                {pt.axisLabel}
              </span>
            )
          })}
        </div>
      </section>

      {/* Recommendation Note */}
      <aside className="mt-6 flex items-start gap-3.5 rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-paper-2)]/70 p-5">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
          <HugeiconsIcon icon={Clock01Icon} size={16} strokeWidth={2} />
        </div>
        <div>
          <p className="text-xs font-bold text-[var(--color-ink)]">
            Saran Waktu Terbaik
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-2)]">
            {profile.quietestHint}
          </p>
        </div>
      </aside>
        </>
      )}
    </div>
  )
}
