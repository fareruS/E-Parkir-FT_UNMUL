import { memo, useEffect, useRef, useState } from 'react'
import {
  Add01Icon,
  Compass01Icon,
  MinusSignIcon,
  Moon02Icon,
  RefreshIcon,
  Sun03Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '@/components/liquid-glass'
import { useApp } from '@/context/AppContext'
import {
  createCampus3DScene,
  type CameraPresetKey,
  type Campus3DController,
  type LightingMode,
} from '@/lib/campus3d/scene-controller'
import type { ParkingArea, VehicleFilter } from '@/types/parking'

const PRESET_OPTIONS: { key: CameraPresetKey; label: string }[] = [
  { key: 'overview', label: 'Utama' },
  { key: 'entrance', label: 'Gerbang' },
  { key: 'courtyard', label: 'Plaza' },
  { key: 'rear', label: 'Belakang' },
]

export const CampusMap3D = memo(function CampusMap3D({
  areas,
  selectedAreaId,
  onSelectArea,
  vehicleFilter,
  isExpanded = false,
  enterFromTopDown = false,
  bottomControlClass = 'bottom-3',
}: {
  areas: ParkingArea[]
  selectedAreaId: string
  onSelectArea: (areaId: string) => void
  vehicleFilter: VehicleFilter
  isExpanded?: boolean
  enterFromTopDown?: boolean
  bottomControlClass?: string
}) {
  const { isDark } = useApp()
  const hostRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<Campus3DController | null>(null)
  const from3DClickRef = useRef(false)
  const onSelectRef = useRef(onSelectArea)
  onSelectRef.current = onSelectArea

  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [lighting, setLighting] = useState<LightingMode>(() =>
    isDark ? 'sunset' : 'day',
  )
  const [activePreset, setActivePreset] = useState<CameraPresetKey | null>(
    'overview',
  )
  const [sceneMoving, setSceneMoving] = useState(false)

  useEffect(() => {
    const el = hostRef.current
    if (!el) return

    setReady(false)
    setFailed(false)

    const ctrl = createCampus3DScene(el, {
      initialAreas: areas,
      initialSelectedAreaId: selectedAreaId,
      initialVehicleFilter: vehicleFilter,
      initialLighting: lighting,
      startFromTopDown: enterFromTopDown,
      onSelectArea: (areaId) => {
        from3DClickRef.current = true
        onSelectRef.current(areaId)
      },
      onReady: () => setReady(true),
      onError: () => setFailed(true),
      onActivityChange: setSceneMoving,
    })

    if (!ctrl) {
      setFailed(true)
      return
    }

    controllerRef.current = ctrl
    return () => {
      ctrl.dispose()
      controllerRef.current = null
      setSceneMoving(false)
    }
    // Mount WebGL scene once while switching inline <-> fullscreen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    controllerRef.current?.syncAreas(areas, selectedAreaId, vehicleFilter)
  }, [areas, selectedAreaId, vehicleFilter])

  const isFirstSelection = useRef(true)

  useEffect(() => {
    if (isFirstSelection.current) {
      isFirstSelection.current = false
      if (enterFromTopDown) return
    }
    if (from3DClickRef.current) {
      from3DClickRef.current = false
      return
    }
    setActivePreset(null)
    controllerRef.current?.flyToArea(selectedAreaId)
  }, [selectedAreaId, enterFromTopDown])

  const handleToggleLighting = () => {
    const next: LightingMode = lighting === 'day' ? 'sunset' : 'day'
    setLighting(next)
    controllerRef.current?.setLighting(next)
  }

  const handlePreset = (key: CameraPresetKey) => {
    setActivePreset(key)
    controllerRef.current?.flyToPreset(key)
  }

  const handleReset = () => {
    setActivePreset('overview')
    controllerRef.current?.resetView()
  }

  const base = import.meta.env.BASE_URL || '/'
  const toneKey = lighting === 'sunset' ? 'sunset' : 'day'
  const previewSrc = `${base}map-assets/campus-${enterFromTopDown ? 'topdown' : '3d-poster'}-${toneKey}.webp`

  return (
    <div
      data-map-backdrop=""
      className="relative h-full w-full overflow-hidden bg-[var(--color-map-ground)]"
    >
      {/* Instant matched preview: top-down 2D render when transitioning from 2D, else 3D poster */}
      {!failed && (
        <div
          aria-hidden="true"
          style={enterFromTopDown ? { containerType: 'size' } : undefined}
          className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden transition-opacity duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            ready ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {enterFromTopDown ? (
            <div
              style={{
                width: 'min(100cqw, calc(100cqh * 148 / 132))',
                aspectRatio: '148 / 132',
              }}
              className="relative shrink-0"
            >
              <img
                src={previewSrc}
                alt="Pratinjau Peta Tampak Atas FT UNMUL"
                decoding="async"
                className="h-full w-full rounded-[16px] object-cover"
              />
            </div>
          ) : (
            <img
              src={previewSrc}
              alt="Pratinjau Peta 3D Kampus FT UNMUL"
              decoding="async"
              className="h-full w-full select-none object-cover"
            />
          )}
        </div>
      )}

      <div
        ref={hostRef}
        className={`relative z-10 h-full w-full transition-opacity duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Subtle status pill only on direct 3D boot; 2D -> 3D transition stays visually seamless */}
      {!ready && !failed && !enterFromTopDown && (
        <div
          aria-busy="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)]/95 px-4 py-2 text-xs font-semibold text-[var(--color-ink)] shadow-[var(--shadow-card)]">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--color-accent)] border-t-transparent" />
            <span>Menyiapkan Peta 3D...</span>
          </div>
        </div>
      )}

      {/* WebGL fallback notice */}
      {failed && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--color-map-ground)] p-6 text-center">
          <HugeiconsIcon
            icon={Compass01Icon}
            size={28}
            className="text-[var(--color-accent)]"
          />
          <p className="text-sm font-bold text-[var(--color-ink)]">
            Peta 3D tidak dapat dimuat
          </p>
          <p className="max-w-xs text-xs text-[var(--color-ink-2)]">
            Perangkat atau peramban tidak mendukung WebGL2. Silakan gunakan mode
            2D di pojok atas.
          </p>
        </div>
      )}

      {/* Fullscreen Camera Preset Strip */}
      {isExpanded && ready && !failed && (
        <div className="pointer-events-none absolute top-16 inset-x-3.5 z-20 flex justify-center">
          <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)]/92 p-1 shadow-[var(--shadow-card)]">
            {PRESET_OPTIONS.map((p) => {
              const active = activePreset === p.key
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => handlePreset(p.key)}
                  className={`h-7 cursor-pointer rounded-full px-3 text-[11px] font-semibold transition-colors duration-200 ease-[var(--ease-out)] ${
                    active
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                      : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {p.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Bottom-left Liquid Glass Atmosphere & Reset Controls */}
      <GlassButtonGroup
        aria-label="Pengaturan tampilan 3D"
        material="clear"
        size="sm"
        live={sceneMoving}
        backdrop="[data-map-backdrop]"
        slack={{ x: 120, fixedWidth: true }}
        className={`absolute left-3 z-20 transition-[bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${bottomControlClass}`}
      >
        <GlassButtonGroupItem
          onClick={handleToggleLighting}
          aria-label={lighting === 'day' ? 'Ganti ke pencahayaan senja' : 'Ganti ke pencahayaan siang'}
          className="gap-1.5 px-2.5 text-xs font-semibold text-[var(--color-ink)]"
        >
          <HugeiconsIcon
            icon={lighting === 'day' ? Sun03Icon : Moon02Icon}
            size={14}
            strokeWidth={2}
          />
          <span>{lighting === 'day' ? 'Siang' : 'Senja'}</span>
        </GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem
          reveal="Reset"
          aria-label="Reset posisi kamera 3D"
          onClick={handleReset}
          className="text-[var(--color-accent)]"
        >
          <HugeiconsIcon icon={RefreshIcon} size={14} strokeWidth={2.1} />
        </GlassButtonGroupItem>
      </GlassButtonGroup>

      {/* Bottom-right Liquid Glass 3D Camera Zoom Controls */}
      <GlassButtonGroup
        aria-label="Kontrol zoom peta 3D"
        material="clear"
        size="sm"
        live={sceneMoving}
        backdrop="[data-map-backdrop]"
        className={`absolute right-3 z-20 transition-[bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${bottomControlClass}`}
      >
        <GlassButtonGroupItem
          onClick={() => controllerRef.current?.zoomBy(1.25)}
          aria-label="Perkecil peta 3D"
          className="px-2.5 text-[var(--color-ink)]"
        >
          <HugeiconsIcon icon={MinusSignIcon} size={14} strokeWidth={2.2} />
        </GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem
          onClick={() => controllerRef.current?.zoomBy(0.78)}
          aria-label="Perbesar peta 3D"
          className="px-2.5 text-[var(--color-accent)]"
        >
          <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={2.2} />
        </GlassButtonGroupItem>
      </GlassButtonGroup>
    </div>
  )
})

export default CampusMap3D
