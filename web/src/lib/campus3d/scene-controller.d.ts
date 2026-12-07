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
  onSelectArea?: (areaId: string) => void
  onReady?: () => void
  onError?: (error: unknown) => void
}

export function createCampus3DScene(
  container: HTMLElement,
  options?: Campus3DOptions,
): Campus3DController | null
