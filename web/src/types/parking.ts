export type VehicleType = 'motor' | 'mobil'
export type VehicleFilter = 'all' | VehicleType
export type AreaStatus = 'Tersedia' | 'Hampir Penuh' | 'Penuh'
export type ThemeMode = 'light' | 'dark' | 'system'
export type MapMode = '2d' | '3d'
export type DayCode = 'Sen' | 'Sel' | 'Rab' | 'Kam' | 'Jum' | 'Sab' | 'Min'
export type SyncStatus = 'idle' | 'loading' | 'live' | 'cached' | 'error'

export interface UserSession {
  nim: string
  name: string
  faculty: string
  token?: string
}

export interface BlockSlot {
  id: string
  code: string
  occupied: boolean
}

export interface ParkingArea {
  id: string
  name: string
  shortName: string
  buildingId: 'masjaya' | 'gedung-c' | 'gedung-d'
  vehicle: VehicleType
  vehicleLabel: string
  blockLabel: string
  entryLabel: string
  availableSlots: number
  totalSlots: number
  status: AreaStatus
  slots: BlockSlot[]
}

export interface HourlyTrendPoint {
  hour: string
  axisLabel: string
  pct: number
  level: 'Sepi' | 'Sedang' | 'Ramai'
  isCurrent?: boolean
}

export interface AreaTrendProfile {
  areaId: string
  days: Record<DayCode, HourlyTrendPoint[]>
  quietestHint: string
}
