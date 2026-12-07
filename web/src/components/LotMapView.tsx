import { memo, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Add01Icon, MinusSignIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '@/components/liquid-glass'
import { useApp } from '@/context/AppContext'
import {
  ZONE_MAP_VIEWPORTS,
  generateAllStalls,
  type StallSpec,
} from '@/lib/campus3d/layout-data'
import type { BlockSlot, ParkingArea } from '@/types/parking'

const MOTO_SPRITES = ['moto-0.webp', 'moto-1.webp', 'moto-2.webp', 'moto-3.webp'] as const
const CAR_SPRITES = ['car-0.webp', 'car-1.webp', 'car-2.webp', 'car-3.webp'] as const

const STALLS_BY_ZONE = (() => {
  const { stalls } = generateAllStalls()
  const grouped = new Map<string, StallSpec[]>()
  for (const s of stalls) {
    let list = grouped.get(s.zoneId)
    if (!list) {
      list = []
      grouped.set(s.zoneId, list)
    }
    list.push(s)
  }
  return grouped
})()

export const LotMapView = memo(function LotMapView({
  area,
  selectedSlotCode,
  onSelectSlot,
}: {
  area: ParkingArea
  selectedSlotCode?: string
  onSelectSlot: (slot: BlockSlot) => void
}) {
  const { isDark } = useApp()
  const [zoom, setZoom] = useState(1)
  const [isPanning, setIsPanning] = useState(false)

  const viewportRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const panRef = useRef({ x: 0, y: 0 })
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    origX: number
    origY: number
    moved: boolean
  } | null>(null)

  const vp = ZONE_MAP_VIEWPORTS[area.id]
  const base = import.meta.env.BASE_URL || '/'
  const mapSrc = `${base}map-assets/zones/${area.id}-${isDark ? 'sunset' : 'day'}.webp`

  const applyTransform = (nextZoom: number, animate = false) => {
    const el = stageRef.current
    if (!el) return
    el.style.transition = animate
      ? 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none'
    el.style.transform = `translate3d(${panRef.current.x}px, ${panRef.current.y}px, 0) scale(${nextZoom})`
  }

  useEffect(() => {
    setZoom(1)
    panRef.current = { x: 0, y: 0 }
    applyTransform(1, false)
  }, [area.id])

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
  }, [zoom])

  const projectedStalls = useMemo(() => {
    if (!vp) return []
    const zoneStalls = STALLS_BY_ZONE.get(vp.zoneId) ?? []
    const fullW = vp.halfW * 2
    const fullH = vp.halfH * 2
    const leftOrigin = vp.cx - vp.halfW
    const topOrigin = vp.cz - vp.halfH

    return zoneStalls.map((stall, index) => {
      const fallbackCode = `${String.fromCharCode(65 + Math.floor(index / 10))}${String((index % 10) + 1).padStart(2, '0')}`
      const apiSlot = area.slots[index]
      const slot: BlockSlot = apiSlot ?? {
        id: fallbackCode,
        code: fallbackCode,
        occupied: stall.occupied,
      }
      return {
        slot,
        leftPct: ((stall.x - leftOrigin) / fullW) * 100,
        topPct: ((stall.z - topOrigin) / fullH) * 100,
        widthPct: (stall.width / fullW) * 100,
        heightPct: (stall.length / fullH) * 100,
        rotDeg: (-stall.rotY * 180) / Math.PI,
      }
    })
  }, [vp, area.slots])

  if (!vp) return null

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: panRef.current.x,
      origY: panRef.current.y,
      moved: false,
    }
    setIsPanning(true)
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || !stageRef.current) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    if (Math.hypot(dx, dy) > 4) drag.moved = true

    const rect = stageRef.current.getBoundingClientRect()
    const maxX = Math.max(0, ((zoom - 1) * rect.width) / (2 * zoom))
    const maxY = Math.max(0, ((zoom - 1) * rect.height) / (2 * zoom))
    panRef.current = {
      x: Math.max(-maxX, Math.min(maxX, drag.origX + dx)),
      y: Math.max(-maxY, Math.min(maxY, drag.origY + dy)),
    }
    applyTransform(zoom, false)
  }

  const handlePointerEnd = () => {
    dragRef.current = null
    setIsPanning(false)
  }

  const isCar = area.vehicle === 'mobil'

  return (
    <div className="rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-[var(--color-ink)]">
            Denah Udara 2D · {area.shortName}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[var(--color-ink-2)]">
            Ketuk petak parkir untuk lihat detail · perbesar untuk ketuk lebih mudah
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold text-[var(--color-ink-2)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] border border-[var(--color-ok)] bg-[var(--color-ok)]/38" />
            Kosong
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] border border-[var(--color-full)]/80 bg-[var(--color-full)]/25" />
            Terisi
          </span>
        </div>
      </div>

      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{
          aspectRatio: `${vp.imgW} / ${vp.imgH}`,
          contain: 'layout style paint',
          touchAction: zoom > 1 ? 'none' : 'pan-y',
        }}
        className={`relative w-full overflow-hidden rounded-[16px] border border-[var(--color-rule-soft)] bg-[var(--color-map-ground)] ${
          zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        <div
          ref={stageRef}
          style={{ transform: 'translate3d(0px, 0px, 0) scale(1)' }}
          className="relative h-full w-full origin-center select-none will-change-transform"
        >
          <img
            src={mapSrc}
            alt={`Foto udara 2D ${area.name} ${area.vehicleLabel}`}
            draggable={false}
            decoding="async"
            className="h-full w-full object-cover"
          />

          {projectedStalls.map(({ slot, leftPct, topPct, widthPct, heightPct, rotDeg }, idx) => {
            const selected = selectedSlotCode === slot.code
            const sprite = isCar
              ? CAR_SPRITES[(idx * 3 + 1) % CAR_SPRITES.length]
              : MOTO_SPRITES[(idx * 7) % MOTO_SPRITES.length]
            return (
              <button
                key={`${area.id}-${slot.code}`}
                type="button"
                onClick={() => {
                  if (dragRef.current?.moved) return
                  onSelectSlot(slot)
                }}
                aria-pressed={selected}
                aria-label={`Slot ${slot.code}: ${slot.occupied ? 'Terisi' : 'Kosong'}`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${widthPct}%`,
                  height: `${heightPct}%`,
                  transform: `translate(-50%, -50%) rotate(${rotDeg}deg)`,
                }}
                className={`tnum absolute flex cursor-pointer items-center justify-center rounded-[2px] border transition-colors duration-150 ${
                  selected
                    ? 'z-20 border-[var(--color-accent-ink)] bg-[var(--color-accent)]/40 text-[var(--color-accent-ink)] ring-2 ring-[var(--color-accent)]'
                    : slot.occupied
                      ? 'border-[var(--color-full)]/80 bg-[var(--color-full)]/20 text-[var(--color-accent-ink)] hover:bg-[var(--color-full)]/35'
                      : 'border-[var(--color-ok)] bg-[var(--color-ok)]/38 text-[var(--color-accent-ink)] hover:bg-[var(--color-ok)]/60'
                }`}
              >
                {slot.occupied && (
                  <img
                    src={`${base}map-assets/sprites/${sprite}`}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    decoding="async"
                    className="pointer-events-none h-full w-full object-contain"
                  />
                )}
                {isCar && (
                  <span
                    className={`pointer-events-none rounded px-1 py-0.5 text-[9px] leading-none font-extrabold ${
                      slot.occupied
                        ? 'absolute bg-[var(--color-ink)]/75 text-[var(--color-accent-ink)]'
                        : 'text-[var(--color-accent-ink)]'
                    }`}
                  >
                    {slot.code}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Zoom Controls */}
        <GlassButtonGroup
          aria-label="Kontrol zoom denah slot"
          material="clear"
          size="sm"
          className="absolute right-3 bottom-3 z-30"
        >
          <GlassButtonGroupItem
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            disabled={zoom <= 1}
            aria-label="Perkecil denah slot"
            className="px-2 text-[var(--color-ink)]"
          >
            <HugeiconsIcon icon={MinusSignIcon} size={14} strokeWidth={2.2} />
          </GlassButtonGroupItem>
          {zoom > 1 && (
            <>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem
                onClick={() => setZoom(1)}
                aria-label="Reset zoom denah slot"
                className="tnum px-2 text-[11px] font-bold text-[var(--color-accent)]"
              >
                {zoom}x
              </GlassButtonGroupItem>
            </>
          )}
          <GlassButtonGroupSeparator />
          <GlassButtonGroupItem
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
            disabled={zoom >= 3}
            aria-label="Perbesar denah slot"
            className="px-2 text-[var(--color-accent)]"
          >
            <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={2.2} />
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>
    </div>
  )
})
