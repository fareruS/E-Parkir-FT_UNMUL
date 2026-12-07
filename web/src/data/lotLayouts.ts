import type { LotLayout } from '@/lib/parking-core'

export const LOT_LAYOUTS: Record<string, LotLayout> = {
  'gedung-c-mobil': {
    areaKey: 'gedung-c-mobil',
    label: 'Parkiran Gedung C · Mobil',
    aspectRatio: 16 / 10,
    slots: [
      { code: 'A01', x: 9, y: 20, w: 19, h: 24, rotation: 0 },
      { code: 'A02', x: 30, y: 20, w: 19, h: 24, rotation: 0 },
      { code: 'A03', x: 51, y: 20, w: 19, h: 24, rotation: 0 },
      { code: 'A04', x: 72, y: 20, w: 19, h: 24, rotation: 0 },
      { code: 'B01', x: 9, y: 58, w: 19, h: 24, rotation: 0 },
      { code: 'B02', x: 30, y: 58, w: 19, h: 24, rotation: 0 },
      { code: 'B03', x: 51, y: 58, w: 19, h: 24, rotation: 0 },
      { code: 'B04', x: 72, y: 58, w: 19, h: 24, rotation: 0 },
    ],
  },
}

export function getLotLayout(areaKey: string): LotLayout | null {
  return LOT_LAYOUTS[areaKey] ?? null
}
