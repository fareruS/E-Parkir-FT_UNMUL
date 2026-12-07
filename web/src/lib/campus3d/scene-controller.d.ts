import type { ParkingArea, VehicleFilter } from '@/types/parking'

export type CameraPresetKey = 'overview' | 'entrance' | 'courtyard' | 'rear'
export type LightingMode = 'day' | 'sunset'

export const AREA_TO_ZONE_ID: Record<string, string>
export const ZONE_TO_AREA_ID: Record<string, string>

export interface Campus3DController {
  setLighting: (mode: LightingMode) => void
  flyToPreset: (key: CameraPresetKey) => void
  flyToArea: (areaId: string) => void
  syncAreas: (
    areas: ParkingArea[],
    selectedAreaId: string,
    vehicleFilter: VehicleFilter,
  ) => void
  zoomBy: (factor: number) => void
  resetView: () => void
  dispose: () => void
}

export interface Campus3DOptions {
  initialAreas?: ParkingArea[]
  initialSelectedAreaId?: string
  initialVehicleFilter?: VehicleFilter
  initialLighting?: LightingMode
  /** Start overhead aligned to 2D ortho framing, then swoop smoothly down to 3D perspective. */
  startFromTopDown?: boolean
  /** Notifies when camera/animation loop starts or stops moving so clear glass only ticks live while active. */
  onActivityChange?: (active: boolean) => void
  onSelectArea?: (areaId: string) => void
  onReady?: () => void
  onError?: (error: unknown) => void
}

export function createCampus3DScene(
  container: HTMLElement,
  options?: Campus3DOptions,
): Campus3DController | null
