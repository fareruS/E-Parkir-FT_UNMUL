import type { AreaStatus, BlockSlot, ParkingArea, VehicleFilter } from '@/types/parking'

export interface LotSlotLayout {
  code: string
  x: number
  y: number
  w: number
  h: number
  rotation: number
}

export interface LotLayout {
  areaKey: string
  label: string
  aspectRatio: number
  slots: LotSlotLayout[]
}

export interface ResolvedLotSlot {
  layout: LotSlotLayout
  slot: BlockSlot
}

export function computeAreaStatus(available: number, total: number): AreaStatus
export function computeCrowdLevel(pct: number): 'Sepi' | 'Sedang' | 'Ramai'
export function resolveProdiFaculty(nim: string, current?: string): string
export function filterAreasByVehicle(areas: ParkingArea[], filter: VehicleFilter): ParkingArea[]
export function sortAreasByAvailability(areas: ParkingArea[]): ParkingArea[]
export function pickRecommendedArea(areas: ParkingArea[]): ParkingArea | null
export function summarizeCapacity(areas: ParkingArea[]): {
  available: number
  total: number
  openAreas: number
  occupancyPct: number
}
export function resolveLayoutSlots(layout: LotLayout, apiSlots: BlockSlot[]): ResolvedLotSlot[]
