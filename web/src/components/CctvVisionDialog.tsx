import { useEffect, useMemo, useRef, useState } from 'react'
import { CctvCameraIcon, RefreshIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { StatusBadge } from '@/components/StatusBadge'
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from '@/components/liquid-glass/glass-popover'
import { eparkirApi } from '@/services/api'
import type { ParkEyeDetectResponse, ParkingArea } from '@/types/parking'

const DEFAULT_CAMERA_BY_AREA: Record<string, string> = {
  'gedung-c-motor': 'unpak_04',
  'gedung-c-mobil': 'unpak_02',
  'gedung-d-motor': 'unpak_03',
  'gedung-d-mobil': 'wiraraja_02',
  'masjaya-motor': 'wiraraja_09',
  'masjaya-mobil': 'wiraraja_04',
}

export function CctvVisionPopover({
  area,
  onDetected,
}: {
  area: ParkingArea
  onDetected?: () => void
}) {
  const [open, setOpen] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [scanTick, setScanTick] = useState(0)
  const [result, setResult] = useState<ParkEyeDetectResponse | null>(null)
  const [error, setError] = useState('')
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null)

  const onDetectedRef = useRef(onDetected)
  onDetectedRef.current = onDetected

  const cameraId = area.cameraId ?? DEFAULT_CAMERA_BY_AREA[area.id] ?? 'unpak_04'

  useEffect(() => {
    setResult(null)
    setError('')
    setFocusedIdx(null)
  }, [area.id, cameraId])

  useEffect(() => {
    if (!open) return
    let active = true
    setFocusedIdx(null)
    setError('')
    setScanning(true)

    eparkirApi
      .detectCamera(cameraId)
      .then((res) => {
        if (!active) return
        setResult(res)
        onDetectedRef.current?.()
      })
      .catch((err: unknown) => {
        if (!active) return
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Gagal memuat frame CCTV dari server ParkEye.'
        setError(msg)
      })
      .finally(() => {
        if (active) setScanning(false)
      })

    return () => {
      active = false
    }
  }, [open, cameraId, scanTick])

  useEffect(() => {
    if (!open) return
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setScanTick((n) => n + 1)
      }
    }, 60_000)
    return () => window.clearInterval(id)
  }, [open])

  const info = result?.info ?? null
  const detections = info?.detections ?? []
  const imgW = info?.image_size?.width || 1920
  const imgH = info?.image_size?.height || 1080
  const svgScale = Math.max(1, imgW / 960)

  const focusedDet = useMemo(
    () => (focusedIdx !== null ? detections[focusedIdx] ?? null : null),
    [detections, focusedIdx],
  )

  const cleanName = area.shortName.replace(/\s*·\s*/g, ' ')
  const counts = info?.counts ?? { motor: 0, mobil: 0 }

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
        align="center"
        className="w-[min(34rem,calc(100vw-2.5rem))]! rounded-[28px]! p-3.5! sm:p-4!"
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <HugeiconsIcon icon={CctvCameraIcon} size={16} strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <GlassPopoverTitle className="truncate px-0! text-[15px] font-bold text-[var(--color-ink)]">
                CCTV {cleanName}
              </GlassPopoverTitle>
              <p className="tnum truncate text-[10px] font-medium text-[var(--color-ink-2)]">
                Kamera: {cameraId} · {info?.model ?? 'YOLO11s'}
              </p>
            </div>
          </div>
          <StatusBadge status={area.status} />
        </div>

        {/* 16:9 Live CCTV Frame + Real ParkEye YOLO Bounding Boxes */}
        <div className="relative aspect-video w-full overflow-hidden rounded-[18px] border border-[var(--color-rule)] bg-[var(--color-cinema-bg)]">
          {result?.image_b64 ? (
            <div
              className={`relative h-full w-full transition-opacity duration-200 ease-[var(--ease-out)] ${
                scanning ? 'opacity-55' : 'opacity-100'
              }`}
            >
              <img
                src={`data:image/jpeg;base64,${result.image_b64}`}
                alt={`Tangkapan live CCTV ${cleanName} (${cameraId})`}
                className="h-full w-full object-contain select-none"
              />

              {detections.length > 0 && (
                <svg
                  viewBox={`0 0 ${imgW} ${imgH}`}
                  preserveAspectRatio="xMidYMid meet"
                  className="absolute inset-0 h-full w-full"
                  aria-label="Anotasi deteksi objek CCTV ParkEye"
                >
                  {detections.map((det, idx) => {
                    const [x1, y1, x2, y2] = det.bbox
                    const bw = Math.max(8, x2 - x1)
                    const bh = Math.max(8, y2 - y1)
                    const isFocused = focusedIdx === idx
                    const isTargetClass = det.class === area.vehicle
                    const strokeColor = isTargetClass
                      ? 'var(--color-full)'
                      : 'var(--color-accent)'
                    const confPct = Math.round(det.confidence * 100)
                    const labelCls =
                      det.class === 'motor'
                        ? 'Motor'
                        : det.class === 'mobil'
                          ? 'Mobil'
                          : det.class
                    const labelText = `${labelCls} ${confPct}%`
                    const pillH = 20 * svgScale
                    const pillW = Math.max(bw, 76 * svgScale)
                    const pillX = Math.min(x1, imgW - pillW - 4 * svgScale)
                    const pillY =
                      y1 >= pillH + 6 * svgScale
                        ? y1 - pillH - 2 * svgScale
                        : y1 + 4 * svgScale

                    return (
                      <g
                        key={`${idx}-${det.class}-${Math.round(x1)}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${labelCls} ${confPct}%`}
                        onClick={() =>
                          setFocusedIdx((prev) => (prev === idx ? null : idx))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setFocusedIdx((prev) => (prev === idx ? null : idx))
                          }
                        }}
                        className="cursor-pointer"
                      >
                        <rect
                          x={x1}
                          y={y1}
                          width={bw}
                          height={bh}
                          rx={6 * svgScale}
                          fill={strokeColor}
                          fillOpacity={isFocused ? 0.28 : 0.14}
                          stroke={strokeColor}
                          strokeWidth={(isFocused ? 3.2 : 2) * svgScale}
                        />
                        <rect
                          x={pillX}
                          y={pillY}
                          width={pillW}
                          height={pillH}
                          rx={4 * svgScale}
                          fill={strokeColor}
                        />
                        <text
                          x={pillX + 6 * svgScale}
                          y={pillY + 14 * svgScale}
                          fill="var(--color-accent-ink)"
                          fontSize={10.5 * svgScale}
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

              {focusedDet && (
                <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-[var(--color-cinema-bg)]/85 px-2.5 py-1 text-[10px] font-semibold text-[var(--color-cinema-ink)]">
                  <span className="tnum">
                    {focusedDet.class === 'motor' ? 'Motor' : 'Mobil'} ·{' '}
                    {Math.round(focusedDet.confidence * 100)}%
                  </span>
                </div>
              )}

              <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-full bg-[var(--color-cinema-bg)]/85 px-2.5 py-1 text-[10px] font-semibold text-[var(--color-cinema-ink)]">
                <span className="tnum">
                  {cameraId} · {counts.motor} motor · {counts.mobil} mobil ·{' '}
                  {info?.inference_ms ?? 0} ms
                </span>
              </div>
            </div>
          ) : error && !scanning ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-5 text-center text-[var(--color-cinema-ink)]">
              <p className="text-xs font-semibold text-[var(--color-cinema-ink)]">
                Kamera {cameraId} gagal dimuat
              </p>
              <p className="max-w-[280px] text-[11px] text-[var(--color-cinema-ink)]/75">
                {error}
              </p>
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--color-cinema-ink)]">
              <HugeiconsIcon
                icon={RefreshIcon}
                size={22}
                className="animate-spin text-[var(--color-accent)]"
              />
              <p className="tnum text-xs font-medium">
                Memindai {cameraId} dengan YOLO11s...
              </p>
            </div>
          )}

          {result?.image_b64 && scanning && (
            <div className="pointer-events-none absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-cinema-bg)]/85 px-2.5 py-1 text-[10px] font-semibold text-[var(--color-cinema-ink)]">
              <HugeiconsIcon icon={RefreshIcon} size={11} className="animate-spin" />
              <span>Memindai ulang...</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-glass-pick=""
            onClick={() => setScanTick((n) => n + 1)}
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
            <span>{error ? 'Coba Lagi' : 'Segarkan'}</span>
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
