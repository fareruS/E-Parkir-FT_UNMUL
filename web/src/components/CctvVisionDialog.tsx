import { useEffect, useMemo, useState } from 'react'
import { AiScanIcon, CctvCameraIcon, RefreshIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { SkeletonBlock } from '@/components/Skeleton'
import { StatusBadge } from '@/components/StatusBadge'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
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

function formatWitaNow(): string {
  try {
    const now = new Date()
    const formatted = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(now)
    return `${formatted.replace(':', '.')} WITA`
  } catch {
    return 'Baru saja WITA'
  }
}

export function CctvVisionDialog({
  open,
  onOpenChange,
  area,
  lastUpdated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  area: ParkingArea
  lastUpdated: string
}) {
  const [showAnnotations, setShowAnnotations] = useState(true)
  const [scanning, setScanning] = useState(false)
  const [scanTime, setScanTime] = useState(lastUpdated)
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
    setScanTime(lastUpdated)
    setFocusedSlotCode(null)
    setScanning(true)
    const timer = window.setTimeout(() => setScanning(false), 320)
    return () => window.clearTimeout(timer)
  }, [open, area.id, lastUpdated])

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
    window.setTimeout(() => {
      setScanTime(formatWitaNow())
      setScanning(false)
    }, 320)
  }

  const occupiedCount = Math.max(0, area.totalSlots - area.availableSlots)
  const vehicleLabel = area.vehicle === 'motor' ? 'Motor' : 'Mobil'

  return (
    <GlassDialog open={open} onOpenChange={onOpenChange}>
      <GlassDialogContent className="w-[min(38rem,calc(100%-1.5rem))]! rounded-[32px]! p-4! sm:p-5!">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <HugeiconsIcon icon={CctvCameraIcon} size={18} strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <GlassDialogTitle className="truncate text-[var(--color-ink)]">
                CCTV · {area.shortName}
              </GlassDialogTitle>
              <GlassDialogDescription className="mt-0.5! text-xs! leading-snug! text-[var(--color-ink-2)] opacity-100!">
                Hasil pemindaian computer vision (YOLOv8n-Parkir) · {area.entryLabel}
              </GlassDialogDescription>
            </div>
          </div>
          <StatusBadge status={area.status} />
        </div>

        {/* 16:9 CCTV Frame + CV Bounding Box Overlay */}
        <div className="relative aspect-video w-full overflow-hidden rounded-[20px] border border-[var(--color-rule)] bg-neutral-900">
          {scanning ? (
            <div
              aria-busy="true"
              className="flex h-full w-full flex-col items-center justify-center gap-3 p-6"
            >
              <SkeletonBlock className="h-32 w-5/6 rounded-[14px] opacity-40" />
              <div className="flex w-5/6 items-center justify-between gap-3">
                <SkeletonBlock className="h-3.5 w-36 opacity-40" />
                <SkeletonBlock className="h-3.5 w-24 opacity-40" />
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
                  alt={`Tangkapan CCTV ${area.shortName}`}
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover select-none"
                />
              ) : (
                <svg
                  viewBox="0 0 960 540"
                  role="img"
                  aria-label={`Tampilan kamera overhead ${area.shortName}`}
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

              {showAnnotations && detections.length > 0 && (
                <svg
                  viewBox="0 0 960 540"
                  className="absolute inset-0 h-full w-full"
                  aria-label="Anotasi deteksi slot computer vision"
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

              {/* Top-left Camera & Scan Timestamp HUD */}
              <div className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-neutral-950/75 px-2.5 py-1 text-[10px] font-semibold text-neutral-100">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="tnum">
                  CAM-{area.vehicle === 'motor' ? 'MTR' : 'MBL'} · {scanTime}
                </span>
              </div>

              {/* Bottom-right Model Count HUD */}
              <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-full bg-neutral-950/75 px-2.5 py-1 text-[10px] font-semibold text-neutral-100">
                <span className="tnum">
                  YOLOv8n · {area.availableSlots} kosong / {occupiedCount} terisi
                </span>
              </div>
            </>
          )}
        </div>

        {/* Telemetry & Annotation Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
          <div className="min-w-0 text-[11px] text-[var(--color-ink-2)]">
            {focusedBox ? (
              <span className="tnum font-semibold text-[var(--color-ink)]">
                Slot {focusedBox.code}:{' '}
                {focusedBox.occupied ? `Terisi (${vehicleLabel})` : 'Kosong'} · akurasi{' '}
                {focusedBox.confidence}%
              </span>
            ) : (
              <div className="flex items-center gap-3 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[var(--color-ok)]" />
                  Kosong
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[var(--color-full)]" />
                  Terisi
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-pressed={showAnnotations}
              onClick={() => setShowAnnotations((prev) => !prev)}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition-colors duration-200 ease-[var(--ease-out)] ${
                showAnnotations
                  ? 'border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--color-rule)] bg-current/5 text-[var(--color-ink)]'
              }`}
            >
              <HugeiconsIcon icon={AiScanIcon} size={13} strokeWidth={2} />
              <span>Anotasi CV</span>
            </button>

            <button
              type="button"
              onClick={handleRescan}
              disabled={scanning}
              aria-label="Segarkan Frame CCTV"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-current/5 px-3 text-[11px] font-semibold text-[var(--color-ink)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-current/10 disabled:opacity-50"
            >
              <HugeiconsIcon
                icon={RefreshIcon}
                size={13}
                strokeWidth={2}
                className={scanning ? 'animate-spin' : undefined}
              />
              <span>Segarkan</span>
            </button>
          </div>
        </div>

        <GlassDialogFooter>
          <GlassDialogClose variant="quiet" className="text-[var(--color-ink)]">
            Tutup
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
