export interface StallSpec {
  zoneId: string
  type: 'car' | 'moto'
  x: number
  z: number
  rotY: number
  width: number
  length: number
  occupied: boolean
}

export interface ZoneMapViewport {
  zoneId: string
  cx: number
  cz: number
  halfW: number
  halfH: number
  imgW: number
  imgH: number
}

export const AREA_TO_ZONE_ID: Record<string, string>
export const ZONE_MAP_VIEWPORTS: Record<string, ZoneMapViewport>

export function generateAllStalls(): {
  stalls: StallSpec[]
  zonesMeta: Array<{ id: string; totalStalls: number }>
}
