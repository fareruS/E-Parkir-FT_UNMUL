import { memo, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import {
  Add01Icon,
  Compass01Icon,
  MinusSignIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '@/components/liquid-glass'
import { clamp, getGlassEngine, stepSpring, type Spring } from '@/components/liquid-glass/engine'
import { lightGlass } from '@/components/liquid-glass/glass-layer'
import { useApp } from '@/context/AppContext'
import { getStatusTokenClasses } from '@/data/parkingData'
import type { ParkingArea, VehicleFilter } from '@/types/parking'

interface PinCoord {
  areaId: string
  leftPct: `${number}%`
  topPct: `${number}%`
}

// Projected orthographic coordinates matching public/maps/campus-topdown-*.webp (148m x 132m)
const AREA_PINS: PinCoord[] = [
  { areaId: 'gedung-c-motor', leftPct: '19.5%', topPct: '27.5%' },
  { areaId: 'gedung-c-mobil', leftPct: '34.66%', topPct: '45.95%' },
  { areaId: 'gedung-d-mobil', leftPct: '57.23%', topPct: '45.95%' },
  { areaId: 'gedung-d-motor', leftPct: '75.62%', topPct: '56.05%' },
  { areaId: 'masjaya-mobil', leftPct: '59.68%', topPct: '64.52%' },
  { areaId: 'masjaya-motor', leftPct: '73.1%', topPct: '79.56%' },
]

const BUILDING_LABELS = [
  { id: 'lecture', label: 'Gedung C', leftPct: '30.74%', topPct: '35.98%' },
  { id: 'laboratory', label: 'Gedung D', leftPct: '61.15%', topPct: '35.98%' },
  { id: 'masjaya', label: 'Masjaya', leftPct: '67.23%', topPct: '70.83%' },
] as const

export const CampusMap = memo(function CampusMap({
  areas,
  selectedAreaId,
  onSelectArea,
  vehicleFilter,
  isExpanded = false,
  dockOpen = false,
  bottomControlClass = 'bottom-3',
}: {
  areas: ParkingArea[]
  selectedAreaId: string
  onSelectArea: (areaId: string) => void
  vehicleFilter: VehicleFilter
  isExpanded?: boolean
  dockOpen?: boolean
  bottomControlClass?: string
}) {
  const { isDark } = useApp()
  const [zoom, setZoom] = useState(1)
  const [isPanning, setIsPanning] = useState(false)
  const [zoomSettling, setZoomSettling] = useState(false)

  const viewportRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const resetSlotRef = useRef<HTMLDivElement>(null)
  const resetSpringRef = useRef<Spring>({ x: 0, v: 0 })
  const resetStopRef = useRef<(() => void) | null>(null)
  const panRef = useRef({ x: 0, y: 0 })
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    origX: number
    origY: number
    moved: boolean
  } | null>(null)

  const areaById = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas])

  const base = import.meta.env.BASE_URL || '/'
  const mapSrc = `${base}map-assets/campus-topdown-${isDark ? 'sunset' : 'day'}.webp`

  const applyTransform = (nextZoom: number, animate = false) => {
    const el = stageRef.current
    if (!el) return
    el.style.transition = animate
      ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none'
    el.style.transform = `translate3d(${panRef.current.x}px, ${panRef.current.y}px, 0) scale(${nextZoom})`
  }

  useEffect(() => {
    if (zoom <= 1) {
      panRef.current = { x: 0, y: 0 }
    } else if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect()
      const maxX = Math.max(0, ((zoom - 1) * rect.width) / (2 * zoom))
      const maxY = Math.max(0, ((zoom - 1) * rect.height) / (2 * zoom))
      panRef.current = {
        x: Math.max(-maxX, Math.min(maxX, panRef.current.x)),
        y: Math.max(-maxY, Math.min(maxY, panRef.current.y)),
      }
    }
    applyTransform(zoom, true)
    setZoomSettling(true)
    const timer = window.setTimeout(() => setZoomSettling(false), 380)
    return () => window.clearTimeout(timer)
  }, [zoom, isExpanded])

  const isMapMoving = isPanning || zoomSettling

  const showReset = zoom > 1
  const zoomLabel = `${Number(zoom.toFixed(2))}x`

  // Sync initial style on mount without JSX inline style overriding imperatively driven opacity/width
  useEffect(() => {
    const slot = resetSlotRef.current
    if (!slot) return
    const host = slot.closest('[data-glass-host]')
    const target = showReset ? 1 : 0
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const applyProgress = (p: number, settled: boolean) => {
      const clamped = Math.max(0, p)
      const inner = slot.firstElementChild as HTMLElement | null
      const naturalW = Math.max(52, inner?.offsetWidth ?? slot.scrollWidth)
      const alpha = clamp((clamped - 0.1) / 0.65, 0, 1)
      slot.style.width =
        settled && target === 1
          ? 'auto'
          : `${(naturalW * clamped).toFixed(2)}px`
      slot.style.opacity = settled ? String(target) : alpha.toFixed(3)
      slot.style.transform = `scale(${(0.84 + 0.16 * clamp(clamped, 0, 1.08)).toFixed(4)})`
      if (host) host.dispatchEvent(new Event('glass-measure'))
    }

    if (host) lightGlass(host)
    resetStopRef.current?.()
    resetStopRef.current = null

    const engine = getGlassEngine()
    if (reduced || !engine) {
      resetSpringRef.current.x = target
      resetSpringRef.current.v = 0
      applyProgress(target, true)
      return
    }

    resetStopRef.current = engine.drive((dt) => {
      if (!slot.isConnected) {
        resetStopRef.current = null
        return false
      }
      const moving = stepSpring(
        resetSpringRef.current,
        target,
        { omega: 18, zeta: 0.72 },
        dt,
      )
      const p = moving ? resetSpringRef.current.x : target
      if (!moving) {
        resetSpringRef.current.x = target
        resetSpringRef.current.v = 0
        resetStopRef.current = null
      }
      applyProgress(p, !moving)
      return moving
    })

    return () => {
      resetStopRef.current?.()
      resetStopRef.current = null
    }
  }, [showReset])

  const handleStagePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 || e.button !== 0 || (e.target as HTMLElement).closest('button')) {
      return
    }
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: panRef.current.x,
      origY: panRef.current.y,
      moved: false,
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
    setIsPanning(true)
  }

  const handleStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const vp = viewportRef.current
    if (!drag || drag.pointerId !== e.pointerId || !vp) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    if (Math.hypot(dx, dy) > 3) drag.moved = true

    const maxX = Math.max(40, (vp.clientWidth * (zoom - 1)) / 2)
    const maxY = Math.max(40, (vp.clientHeight * (zoom - 1)) / 2)
    panRef.current = {
      x: Math.max(-maxX, Math.min(maxX, drag.origX + dx)),
      y: Math.max(-maxY, Math.min(maxY, drag.origY + dy)),
    }
    applyTransform(zoom, false)
  }

  const handleStagePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    dragRef.current = null
    setIsPanning(false)
  }

  return (
    <div
      data-map-backdrop=""
      className="relative h-full w-full overflow-hidden bg-[var(--color-map-ground)]"
    >
      {/* Top-left compass & vehicle filter indicator (hidden in fullscreen where top bar lives) */}
      {!isExpanded && (
        <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)]/92 px-2.5 py-1 text-[11px] font-semibold text-[var(--color-ink)]">
            <HugeiconsIcon
              icon={Compass01Icon}
              size={13}
              className="text-[var(--color-accent)]"
            />
            U
          </span>
          {vehicleFilter !== 'all' && (
            <span className="inline-flex items-center rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)]/92 px-2.5 py-1 text-[11px] font-semibold capitalize text-[var(--color-ink)]">
              {vehicleFilter}
            </span>
          )}
        </div>
      )}

      {/* Shared bottom HUD row prevents legend and morphing zoom pill from colliding on narrow viewports */}
      <div
        className={`pointer-events-none absolute inset-x-3 z-20 flex items-center justify-between gap-2 transition-[bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${bottomControlClass}`}
      >
        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)]/92 px-2.5 py-1 sm:gap-2.5 sm:px-3">
          <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-[var(--color-ink)] sm:text-[10px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-ok)] sm:h-2 sm:w-2" />
            Luang
          </span>
          <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-[var(--color-ink)] sm:text-[10px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-warn)] sm:h-2 sm:w-2" />
            Hampir
          </span>
          <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-[var(--color-ink)] sm:text-[10px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-full)] sm:h-2 sm:w-2" />
            Penuh
          </span>
        </div>

        {/* Bottom-right Liquid Glass zoom controls */}
        <GlassButtonGroup
          aria-label="Kontrol zoom peta"
          material="clear"
          size="sm"
          live={isMapMoving}
          backdrop="[data-map-backdrop]"
          slack={{ x: 140, fixedWidth: true }}
          className="pointer-events-auto"
        >
          <GlassButtonGroupItem
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            disabled={!showReset}
            aria-label="Perkecil peta"
            className="px-2 text-[var(--color-ink)]"
          >
            <HugeiconsIcon icon={MinusSignIcon} size={14} strokeWidth={2.2} />
          </GlassButtonGroupItem>
          <div
            ref={resetSlotRef}
            aria-hidden={!showReset}
            className="inline-flex shrink-0 origin-center items-center overflow-hidden"
          >
            <span className="inline-flex shrink-0 items-center">
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem
                onClick={() => setZoom(1)}
                disabled={!showReset}
                tabIndex={showReset ? 0 : -1}
                aria-label="Reset zoom peta"
                className="tnum px-2 text-[11px] font-bold text-[var(--color-accent)]"
              >
                {zoomLabel}
              </GlassButtonGroupItem>
            </span>
          </div>
          <GlassButtonGroupSeparator />
          <GlassButtonGroupItem
            onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
            disabled={zoom >= 2.25}
            aria-label="Perbesar peta"
            className="px-2 text-[var(--color-accent)]"
          >
            <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={2.2} />
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>

      {/* Container-query sized wrapper keeps 148:132 ortho projection pinned accurately */}
      <div
        ref={viewportRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerEnd}
        onPointerCancel={handleStagePointerEnd}
        style={{
          containerType: 'size',
          contain: 'layout style paint',
          touchAction: zoom > 1 ? 'none' : 'pan-y',
        }}
        className={`relative flex h-full w-full items-center justify-center overflow-hidden ${
          zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
        } ${isExpanded && dockOpen ? 'pt-14 pb-[230px]' : ''}`}
      >
        <div
          ref={stageRef}
          style={{
            width: 'min(100cqw, calc(100cqh * 148 / 132))',
            aspectRatio: '148 / 132',
            transform: 'translate3d(0px, 0px, 0) scale(1)',
          }}
          className="relative shrink-0 origin-center select-none will-change-transform"
        >
          <img
            src={mapSrc}
            alt="Peta Tampak Atas 3D Kampus Fakultas Teknik Universitas Mulawarman"
            draggable={false}
            decoding="async"
            className="h-full w-full rounded-[16px] object-cover"
          />

          {/* Subtle building orientation labels */}
          {BUILDING_LABELS.map((b) => (
            <span
              key={b.id}
              style={{ left: b.leftPct, top: b.topPct }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)]/85 px-2 py-0.5 text-[10px] font-bold tracking-tight text-[var(--color-ink)] whitespace-nowrap shadow-[var(--shadow-card)]"
            >
              {b.label}
            </span>
          ))}

          {/* Interactive capacity pin buttons aligned to projected 3D stall centroids */}
          {AREA_PINS.map((pin) => {
            const area = areaById.get(pin.areaId)
            if (!area) return null
            const isSelected = area.id === selectedAreaId
            const tokenCls = getStatusTokenClasses(area.status)
            const dimmed =
              vehicleFilter !== 'all' && area.vehicle !== vehicleFilter

            return (
              <button
                key={pin.areaId}
                type="button"
                onClick={() => onSelectArea(area.id)}
                aria-pressed={isSelected}
                aria-label={`${area.shortName}, ${area.availableSlots} dari ${area.totalSlots} tersedia (${area.status})`}
                style={{ left: pin.leftPct, top: pin.topPct }}
                className={`tnum absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none whitespace-nowrap shadow-[var(--shadow-card)] transition-transform duration-150 hover:scale-105 ${
                  dimmed ? 'opacity-45' : 'opacity-100'
                } ${
                  isSelected
                    ? 'z-10 scale-110 border-[var(--color-surface)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] ring-4 ring-[var(--color-accent)]/25'
                    : 'border-[var(--color-rule)] bg-[var(--color-surface)]/95 text-[var(--color-ink)]'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {!isSelected && (
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${tokenCls.dot}`}
                    />
                  )}
                  <span>{area.availableSlots}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
})
