import { useEffect, useMemo, useState } from 'react'
import { CctvCameraIcon, RefreshIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { SkeletonBlock } from '@/components/Skeleton'
import { StatusBadge } from '@/components/StatusBadge'
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from '@/components/liquid-glass/glass-popover'
import type { ParkingArea } from '@/types/parking'

interface VisionBox {
  code: string
  occupied: boolean
  confidence: number
  x: number
  y: number
  w: number
  h: number
}

const MOTOR_PHOTO_DETECTIONS: readonly VisionBox[] = [
  { code: 'A01', occupied: false, confidence: 98, x: 170, y: 196, w: 96, h: 52 },
  { code: 'A02', occupied: true, confidence: 96, x: 274, y: 164, w: 54, h: 82 },
  { code: 'A03', occupied: true, confidence: 95, x: 330, y: 166, w: 50, h: 80 },
  { code: 'A04', occupied: true, confidence: 94, x: 438, y: 164, w: 50, h: 82 },
  { code: 'A05', occupied: false, confidence: 99, x: 492, y: 196, w: 92, h: 52 },
  { code: 'A06', occupied: true, confidence: 93, x: 608, y: 156, w: 54, h: 86 },
  { code: 'B01', occupied: true, confidence: 97, x: 72, y: 276, w: 100, h: 146 },
  { code: 'B02', occupied: true, confidence: 96, x: 214, y: 282, w: 88, h: 146 },
  { code: 'B03', occupied: true, confidence: 98, x: 304, y: 284, w: 82, h: 148 },
  { code: 'B04', occupied: false, confidence: 99, x: 392, y: 332, w: 178, h: 108 },
  { code: 'B05', occupied: true, confidence: 95, x: 586, y: 272, w: 94, h: 164 },
  { code: 'B06', occupied: true, confidence: 94, x: 722, y: 274, w: 98, h: 158 },
  { code: 'B07', occupied: false, confidence: 97, x: 824, y: 330, w: 98, h: 104 },
]

export function CctvVisionPopover({ area }: { area: ParkingArea }) {
  const [open, setOpen] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const [focusedSlotCode, setFocusedSlotCode] = useState<string | null>(null)

  const customFeedUrl = (area as ParkingArea & { cctvAnnotatedUrl?: string })
    .cctvAnnotatedUrl
  const cctvImageUrl =
    customFeedUrl ??
    (area.vehicle === 'motor' ? `${import.meta.env.BASE_URL}cctv/motor-lot.jpg` : null)

  const showingMotorPhoto = Boolean(
    cctvImageUrl && area.vehicle === 'motor' && !customFeedUrl && !imageFailed,
  )

  useEffect(() => {
    setImageFailed(false)
  }, [cctvImageUrl])

  useEffect(() => {
    if (!open) return
    setFocusedSlotCode(null)
    setScanning(true)
    const timer = window.setTimeout(() => setScanning(false), 300)
    return () => window.clearTimeout(timer)
  }, [open, area.id])

  const slotDetections = useMemo<VisionBox[]>(() => {
    const sample = area.slots.slice(0, 12)
    return sample.map((slot, idx) => {
      const topRow = idx < 6
      const col = idx % 6
      const x = topRow ? 112 + col * 124 : 56 + col * 144
      const y = topRow ? 148 : 312
      const w = topRow ? 112 : 130
      const h = topRow ? 128 : 152
      const confidence = 91 + ((idx * 7 + slot.code.charCodeAt(0)) % 9)
      return {
        code: slot.code,
        occupied: slot.occupied,
        confidence,
        x,
        y,
        w,
        h,
      }
    })
  }, [area.slots])

  const detections = showingMotorPhoto ? MOTOR_PHOTO_DETECTIONS : slotDetections

  const focusedBox = useMemo(
    () => detections.find((d) => d.code === focusedSlotCode) ?? null,
    [detections, focusedSlotCode],
  )

  const handleRescan = () => {
    setScanning(true)
    window.setTimeout(() => setScanning(false), 300)
  }

  const occupiedCount = Math.max(0, area.totalSlots - area.availableSlots)
  const vehicleLabel = area.vehicle === 'motor' ? 'Motor' : 'Mobil'
  const cleanName = area.shortName.replace(/\s*·\s*/g, ' ')

  return (
    <GlassPopover open={open} onOpenChange={setOpen} from="top">
      <GlassPopoverTrigger className="h-10 gap-2 px-4 text-xs font-semibold text-[var(--color-ink)]">
        <HugeiconsIcon
          icon={CctvCameraIcon}
          size={15}
          strokeWidth={2}
          className="text-[var(--color-accent)]"
        />
        Lihat CCTV
      </GlassPopoverTrigger>

      <GlassPopoverContent
        over="edge"
        side="bottom"
        align="start"
        className="w-[min(34rem,calc(100vw-2rem))]! rounded-[28px]! p-3.5! sm:p-4!"
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <HugeiconsIcon icon={CctvCameraIcon} size={16} strokeWidth={2} />
            </span>
            <GlassPopoverTitle className="truncate px-0! text-[15px] font-bold text-[var(--color-ink)]">
              CCTV {cleanName}
            </GlassPopoverTitle>
          </div>
          <StatusBadge status={area.status} />
        </div>

        {/* 16:9 CCTV Frame + Annotated Bounding Boxes */}
        <div className="relative aspect-video w-full overflow-hidden rounded-[18px] border border-[var(--color-rule)] bg-neutral-900">
          {scanning ? (
            <div
              aria-busy="true"
              className="flex h-full w-full flex-col items-center justify-center gap-3 p-6"
            >
              <SkeletonBlock className="h-32 w-5/6 rounded-[14px] opacity-40" />
              <div className="flex w-5/6 items-center justify-between gap-3">
                <SkeletonBlock className="h-3.5 w-32 opacity-40" />
                <SkeletonBlock className="h-3.5 w-20 opacity-40" />
              </div>
              <p className="text-[11px] font-medium text-neutral-300">
                Memindai frame CCTV...
              </p>
            </div>
          ) : (
            <>
              {cctvImageUrl && !imageFailed ? (
                <img
                  src={cctvImageUrl}
                  alt={`Tangkapan CCTV ${cleanName}`}
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover select-none"
                />
              ) : (
                <svg
                  viewBox="0 0 960 540"
                  role="img"
                  aria-label={`Tampilan kamera overhead ${cleanName}`}
                  className="h-full w-full bg-neutral-800"
                >
                  <rect x="0" y="0" width="960" height="540" fill="oklch(28% 0.012 240)" />
                  <rect x="44" y="106" width="872" height="386" rx="16" fill="oklch(34% 0.01 240)" />
                  <rect x="44" y="96" width="872" height="12" rx="4" fill="oklch(48% 0.03 145)" />
                  <line
                    x1="48"
                    y1="292"
                    x2="912"
                    y2="292"
                    stroke="oklch(68% 0.01 240)"
                    strokeWidth="2"
                    strokeDasharray="12 10"
                  />
                  {slotDetections.map((bay) => (
                    <g key={bay.code}>
                      <rect
                        x={bay.x + 2}
                        y={bay.y + 2}
                        width={bay.w - 4}
                        height={bay.h - 4}
                        rx="6"
                        fill="oklch(30% 0.01 240)"
                        stroke="oklch(82% 0.01 90)"
                        strokeWidth="1.5"
                        strokeOpacity="0.45"
                      />
                      {bay.occupied && (
                        <g>
                          <rect
                            x={bay.x + 18}
                            y={bay.y + 18}
                            width={bay.w - 36}
                            height={bay.h - 34}
                            rx="14"
                            fill="oklch(52% 0.025 245)"
                            stroke="oklch(75% 0.02 245)"
                            strokeWidth="1.5"
                          />
                          <rect
                            x={bay.x + 26}
                            y={bay.y + 34}
                            width={bay.w - 52}
                            height={(bay.h - 34) * 0.48}
                            rx="8"
                            fill="oklch(40% 0.025 245)"
                          />
                        </g>
                      )}
                    </g>
                  ))}
                </svg>
              )}

              {detections.length > 0 && (
                <svg
                  viewBox="0 0 960 540"
                  className="absolute inset-0 h-full w-full"
                  aria-label="Anotasi deteksi slot parkir"
                >
                  {detections.map((box) => {
                    const isFocused = focusedSlotCode === box.code
                    const strokeColor = box.occupied
                      ? 'var(--color-full)'
                      : 'var(--color-ok)'
                    const compact = box.w <= 88
                    const labelText = compact
                      ? `${box.code} ${box.confidence}%`
                      : box.occupied
                        ? `${box.code} · ${vehicleLabel} ${box.confidence}%`
                        : `${box.code} · Kosong ${box.confidence}%`
                    const pillWidth = compact ? Math.max(box.w, 66) : Math.min(box.w - 8, 124)
                    const pillX = compact ? box.x : box.x + 4
                    const pillY = compact ? Math.max(8, box.y - 22) : box.y + 4

                    return (
                      <g
                        key={box.code}
                        role="button"
                        tabIndex={0}
                        aria-label={`Slot ${box.code} ${box.occupied ? vehicleLabel : 'Kosong'} ${box.confidence}%`}
                        onClick={() =>
                          setFocusedSlotCode((prev) =>
                            prev === box.code ? null : box.code,
                          )
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setFocusedSlotCode((prev) =>
                              prev === box.code ? null : box.code,
                            )
                          }
                        }}
                        className="cursor-pointer outline-none"
                      >
                        <rect
                          x={box.x}
                          y={box.y}
                          width={box.w}
                          height={box.h}
                          rx="8"
                          fill={strokeColor}
                          fillOpacity={isFocused ? 0.28 : box.occupied ? 0.16 : 0.14}
                          stroke={strokeColor}
                          strokeWidth={isFocused ? 3.2 : 2}
                        />
                        <rect
                          x={pillX}
                          y={pillY}
                          width={pillWidth}
                          height="19"
                          rx="5"
                          fill={strokeColor}
                        />
                        <text
                          x={pillX + 6}
                          y={pillY + 13}
                          fill="oklch(98% 0.004 90)"
                          fontSize="10"
                          fontWeight="700"
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        >
                          {labelText}
                        </text>
                      </g>
                    )
                  })}
                </svg>
              )}

              {focusedBox && (
                <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-neutral-950/75 px-2.5 py-1 text-[10px] font-semibold text-neutral-100">
                  <span className="tnum">
                    Slot {focusedBox.code} · {focusedBox.occupied ? vehicleLabel : 'Kosong'}
                  </span>
                </div>
              )}

              <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-full bg-neutral-950/75 px-2.5 py-1 text-[10px] font-semibold text-neutral-100">
                <span className="tnum">
                  {area.availableSlots} kosong · {occupiedCount} terisi
                </span>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-glass-pick=""
            onClick={handleRescan}
            disabled={scanning}
            aria-label="Segarkan Frame CCTV"
            className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-current/8 px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:bg-current/12 disabled:opacity-50"
          >
            <HugeiconsIcon
              icon={RefreshIcon}
              size={14}
              strokeWidth={2}
              className={scanning ? 'animate-spin' : undefined}
            />
            <span>Segarkan</span>
          </button>

          <GlassPopoverClose
            variant="quiet"
            className="flex-1 text-xs text-[var(--color-ink)]"
          >
            Tutup
          </GlassPopoverClose>
        </div>
      </GlassPopoverContent>
    </GlassPopover>
  )
}
