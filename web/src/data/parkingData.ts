import { computeCrowdLevel } from '@/lib/parking-core'
import type {
  AreaStatus,
  AreaTrendProfile,
  BlockSlot,
  DayCode,
  HourlyTrendPoint,
  ParkingArea,
} from '@/types/parking'

export function getStatusTokenClasses(status: AreaStatus) {
  if (status === 'Tersedia') {
    return {
      text: 'text-[var(--color-ok)]',
      bg: 'bg-[var(--color-ok-bg)]',
      dot: 'bg-[var(--color-ok)]',
      stroke: 'var(--color-ok)',
      fill: 'var(--color-ok-bg)',
    }
  }
  if (status === 'Hampir Penuh') {
    return {
      text: 'text-[var(--color-warn)]',
      bg: 'bg-[var(--color-warn-bg)]',
      dot: 'bg-[var(--color-warn)]',
      stroke: 'var(--color-warn)',
      fill: 'var(--color-warn-bg)',
    }
  }
  return {
    text: 'text-[var(--color-full)]',
    bg: 'bg-[var(--color-full-bg)]',
    dot: 'bg-[var(--color-full)]',
    stroke: 'var(--color-full)',
    fill: 'var(--color-full-bg)',
  }
}

export function getCurrentWitaTimeContext(): {
  dayCode: DayCode
  hourIndex: number
} {
  // WITA = UTC+8 (Samarinda / Universitas Mulawarman)
  const now = new Date()
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000
  const wita = new Date(utcMs + 8 * 3600_000)

  const dayMap: Record<number, DayCode> = {
    0: 'Min',
    1: 'Sen',
    2: 'Sel',
    3: 'Rab',
    4: 'Kam',
    5: 'Jum',
    6: 'Sab',
  }
  const dayCode = dayMap[wita.getDay()] ?? 'Sen'
  const hour = wita.getHours()
  const slotHours = [6, 8, 10, 12, 14, 16, 18, 20]
  let bestIdx = 0
  let bestDiff = Math.abs(hour - slotHours[0])
  for (let i = 1; i < slotHours.length; i++) {
    const diff = Math.abs(hour - slotHours[i])
    if (diff < bestDiff) {
      bestDiff = diff
      bestIdx = i
    }
  }
  return { dayCode, hourIndex: bestIdx }
}

function buildSlots(totalSlots: number, occupiedCount: number): BlockSlot[] {
  const target = Math.max(0, Math.min(totalSlots, occupiedCount))
  const perRow = totalSlots <= 8 ? 4 : totalSlots <= 24 ? 6 : 10
  const slots: BlockSlot[] = []
  let acc = 0
  for (let i = 0; i < totalSlots; i++) {
    acc += target
    const occupied = acc >= totalSlots
    if (occupied) acc -= totalSlots
    const rowChar = String.fromCharCode(65 + Math.floor(i / perRow))
    const colNum = (i % perRow) + 1
    const code = `${rowChar}${colNum < 10 ? '0' : ''}${colNum}`
    slots.push({ id: code, code, occupied })
  }
  return slots
}

export const INITIAL_PARKING_AREAS: ParkingArea[] = [
  {
    id: 'masjaya-motor',
    name: 'Parkiran Masjaya',
    shortName: 'Masjaya · Motor',
    buildingId: 'masjaya',
    vehicle: 'motor',
    vehicleLabel: 'Motor',
    blockLabel: 'Area Khusus Motor · Blok Timur',
    entryLabel: 'Pintu Masuk Parkiran Masjaya',
    cameraId: 'wiraraja_09',
    availableSlots: 28,
    totalSlots: 67,
    status: 'Tersedia',
    slots: buildSlots(67, 39),
  },
  {
    id: 'masjaya-mobil',
    name: 'Parkiran Masjaya',
    shortName: 'Masjaya · Mobil',
    buildingId: 'masjaya',
    vehicle: 'mobil',
    vehicleLabel: 'Mobil',
    blockLabel: 'Area Khusus Mobil · Blok Selatan',
    entryLabel: 'Gerbang Mobil Masjaya',
    cameraId: 'wiraraja_04',
    availableSlots: 1,
    totalSlots: 7,
    status: 'Hampir Penuh',
    slots: buildSlots(7, 6),
  },
  {
    id: 'gedung-c-motor',
    name: 'Parkiran Gedung C',
    shortName: 'Gedung C · Motor',
    buildingId: 'gedung-c',
    vehicle: 'motor',
    vehicleLabel: 'Motor',
    blockLabel: 'Area Khusus Motor · Blok Utara',
    entryLabel: 'Pintu Masuk Gedung C',
    cameraId: 'unpak_04',
    availableSlots: 74,
    totalSlots: 250,
    status: 'Tersedia',
    slots: buildSlots(250, 176),
  },
  {
    id: 'gedung-c-mobil',
    name: 'Parkiran Gedung C',
    shortName: 'Gedung C · Mobil',
    buildingId: 'gedung-c',
    vehicle: 'mobil',
    vehicleLabel: 'Mobil',
    blockLabel: 'Area Khusus Mobil · Blok Barat',
    entryLabel: 'Portal Mobil Gedung C',
    cameraId: 'unpak_02',
    availableSlots: 0,
    totalSlots: 7,
    status: 'Penuh',
    slots: buildSlots(7, 7),
  },
  {
    id: 'gedung-d-motor',
    name: 'Parkiran Gedung D',
    shortName: 'Gedung D · Motor',
    buildingId: 'gedung-d',
    vehicle: 'motor',
    vehicleLabel: 'Motor',
    blockLabel: 'Area Khusus Motor · Blok Tengah',
    entryLabel: 'Pintu Masuk Gedung D',
    cameraId: 'unpak_03',
    availableSlots: 24,
    totalSlots: 98,
    status: 'Hampir Penuh',
    slots: buildSlots(98, 74),
  },
  {
    id: 'gedung-d-mobil',
    name: 'Parkiran Gedung D',
    shortName: 'Gedung D · Mobil',
    buildingId: 'gedung-d',
    vehicle: 'mobil',
    vehicleLabel: 'Mobil',
    blockLabel: 'Area Khusus Mobil · Blok Timur',
    entryLabel: 'Gerbang Mobil Gedung D',
    cameraId: 'wiraraja_02',
    availableSlots: 3,
    totalSlots: 8,
    status: 'Tersedia',
    slots: buildSlots(8, 5),
  },
]

export const DAYS_OF_WEEK: { code: DayCode; fullName: string }[] = [
  { code: 'Sen', fullName: 'Senin' },
  { code: 'Sel', fullName: 'Selasa' },
  { code: 'Rab', fullName: 'Rabu' },
  { code: 'Kam', fullName: 'Kamis' },
  { code: 'Jum', fullName: 'Jumat' },
  { code: 'Sab', fullName: 'Sabtu' },
  { code: 'Min', fullName: 'Minggu' },
]

const HOURS = ['06.00', '08.00', '10.00', '12.00', '14.00', '16.00', '18.00', '20.00']
const AXIS_LABELS = ['06', '08', '10', '12', '14', '16', '18', '20']

function makeHourly(values: number[]): HourlyTrendPoint[] {
  return values.map((pct, index) => ({
    hour: HOURS[index],
    axisLabel: AXIS_LABELS[index],
    pct,
    level: computeCrowdLevel(pct),
    isCurrent: index === 2,
  }))
}

export const AREA_TRENDS: Record<string, AreaTrendProfile> = {
  'gedung-c-motor': {
    areaId: 'gedung-c-motor',
    quietestHint: 'Biasanya paling sepi pukul 13.00 sampai 15.00 (keterisian sekitar 35%).',
    days: {
      Sen: makeHourly([22, 80, 88, 62, 38, 68, 30, 14]),
      Sel: makeHourly([18, 76, 84, 58, 34, 64, 28, 12]),
      Rab: makeHourly([20, 74, 82, 60, 36, 62, 26, 12]),
      Kam: makeHourly([16, 72, 79, 54, 32, 58, 25, 10]),
      Jum: makeHourly([18, 68, 74, 42, 48, 54, 22, 10]),
      Sab: makeHourly([10, 28, 34, 30, 24, 18, 12, 8]),
      Min: makeHourly([6, 12, 16, 14, 12, 10, 8, 6]),
    },
  },
  'gedung-c-mobil': {
    areaId: 'gedung-c-mobil',
    quietestHint: 'Slot mobil Gedung C mulai padat pukul 08.00; alternatif terbaik setelah pukul 16.00.',
    days: {
      Sen: makeHourly([28, 92, 100, 96, 84, 72, 36, 16]),
      Sel: makeHourly([25, 88, 100, 92, 80, 68, 32, 14]),
      Rab: makeHourly([24, 86, 96, 90, 78, 66, 30, 12]),
      Kam: makeHourly([22, 84, 92, 88, 74, 64, 28, 12]),
      Jum: makeHourly([20, 80, 88, 66, 72, 58, 24, 10]),
      Sab: makeHourly([12, 32, 38, 34, 26, 20, 14, 8]),
      Min: makeHourly([8, 14, 18, 16, 12, 10, 8, 6]),
    },
  },
  'masjaya-motor': {
    areaId: 'masjaya-motor',
    quietestHint: 'Area Masjaya Motor cenderung lengang pukul 12.00 sampai 14.30 (sekitar 40% terisi).',
    days: {
      Sen: makeHourly([18, 66, 72, 44, 38, 60, 34, 16]),
      Sel: makeHourly([16, 62, 65, 42, 36, 56, 30, 14]),
      Rab: makeHourly([16, 64, 68, 45, 38, 58, 32, 14]),
      Kam: makeHourly([15, 60, 64, 40, 34, 52, 28, 12]),
      Jum: makeHourly([22, 68, 74, 82, 46, 50, 26, 12]),
      Sab: makeHourly([12, 30, 36, 28, 22, 18, 14, 8]),
      Min: makeHourly([8, 14, 18, 16, 14, 10, 8, 6]),
    },
  },
  'masjaya-mobil': {
    areaId: 'masjaya-mobil',
    quietestHint: 'Keterisian mobil Masjaya tinggi di jam kuliah pagi; disarankan datang sebelum 07.30.',
    days: {
      Sen: makeHourly([24, 82, 90, 78, 64, 58, 28, 12]),
      Sel: makeHourly([22, 78, 87, 74, 60, 54, 26, 10]),
      Rab: makeHourly([20, 76, 85, 72, 58, 52, 24, 10]),
      Kam: makeHourly([20, 74, 82, 70, 56, 50, 24, 10]),
      Jum: makeHourly([24, 78, 86, 88, 62, 48, 22, 10]),
      Sab: makeHourly([12, 34, 40, 36, 28, 20, 12, 8]),
      Min: makeHourly([8, 16, 20, 18, 14, 12, 8, 6]),
    },
  },
  'gedung-d-motor': {
    areaId: 'gedung-d-motor',
    quietestHint: 'Parkiran Gedung D Motor paling sepi menjelang sore setelah pukul 16.30.',
    days: {
      Sen: makeHourly([20, 78, 86, 74, 52, 68, 32, 14]),
      Sel: makeHourly([18, 76, 83, 70, 48, 64, 30, 12]),
      Rab: makeHourly([18, 74, 80, 68, 46, 62, 28, 12]),
      Kam: makeHourly([16, 72, 78, 64, 44, 58, 26, 10]),
      Jum: makeHourly([16, 68, 74, 52, 54, 52, 24, 10]),
      Sab: makeHourly([10, 26, 32, 28, 22, 16, 10, 6]),
      Min: makeHourly([6, 12, 14, 12, 10, 8, 6, 4]),
    },
  },
  'gedung-d-mobil': {
    areaId: 'gedung-d-mobil',
    quietestHint: 'Slot mobil Gedung D relatif stabil; tersedia cukup banyak ruang setelah pukul 14.00.',
    days: {
      Sen: makeHourly([18, 62, 68, 64, 44, 48, 22, 10]),
      Sel: makeHourly([16, 58, 61, 56, 40, 44, 20, 10]),
      Rab: makeHourly([16, 56, 60, 54, 38, 42, 18, 8]),
      Kam: makeHourly([14, 54, 58, 52, 36, 40, 18, 8]),
      Jum: makeHourly([14, 52, 56, 46, 42, 38, 16, 8]),
      Sab: makeHourly([10, 24, 28, 24, 18, 14, 10, 6]),
      Min: makeHourly([6, 10, 14, 12, 10, 8, 6, 4]),
    },
  },
}
