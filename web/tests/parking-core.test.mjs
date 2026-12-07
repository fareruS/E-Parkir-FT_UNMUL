import assert from 'node:assert/strict'
import test from 'node:test'
import {
  computeAreaStatus,
  computeCrowdLevel,
  filterAreasByVehicle,
  pickRecommendedArea,
  resolveLayoutSlots,
  resolveProdiFaculty,
  sortAreasByAvailability,
  summarizeCapacity,
} from '../src/lib/parking-core.js'

test('computeAreaStatus enforces capacity thresholds', () => {
  assert.equal(computeAreaStatus(0, 24), 'Penuh')
  assert.equal(computeAreaStatus(-2, 24), 'Penuh')
  assert.equal(computeAreaStatus(4, 30), 'Hampir Penuh')
  assert.equal(computeAreaStatus(25, 100), 'Hampir Penuh')
  assert.equal(computeAreaStatus(26, 100), 'Tersedia')
})

test('computeCrowdLevel classifies hourly occupancy', () => {
  assert.equal(computeCrowdLevel(76), 'Ramai')
  assert.equal(computeCrowdLevel(75), 'Sedang')
  assert.equal(computeCrowdLevel(40), 'Sedang')
  assert.equal(computeCrowdLevel(39), 'Sepi')
})

test('resolveProdiFaculty resolves NIM prefixes cleanly', () => {
  assert.equal(resolveProdiFaculty('2509116041'), 'Sistem Informasi · Fakultas Teknik')
  assert.equal(resolveProdiFaculty('2309106001'), 'Informatika · Fakultas Teknik')
  assert.equal(resolveProdiFaculty('2309016001', 'AIS Unmul'), 'Teknik Sipil · Fakultas Teknik')
  assert.equal(resolveProdiFaculty('2309016001', 'Teknik Sipil · FT'), 'Teknik Sipil · FT')
})

test('filterAreasByVehicle and summarizeCapacity compute totals accurately', () => {
  const sample = [
    { id: 'a', vehicle: 'motor', availableSlots: 10, totalSlots: 40 },
    { id: 'b', vehicle: 'mobil', availableSlots: 0, totalSlots: 20 },
  ]
  assert.equal(filterAreasByVehicle(sample, 'all').length, 2)
  assert.equal(filterAreasByVehicle(sample, 'motor').length, 1)
  assert.deepEqual(summarizeCapacity(sample), {
    available: 10,
    total: 60,
    openAreas: 1,
    occupancyPct: 83,
  })
})

test('resolveLayoutSlots maps codes case-insensitively with index fallback', () => {
  const layout = {
    areaKey: 'gedung-c-mobil',
    label: 'Gedung C',
    aspectRatio: 1.6,
    slots: [
      { code: 'A01', x: 9, y: 20, w: 19, h: 24, rotation: 0 },
      { code: 'A02', x: 30, y: 20, w: 19, h: 24, rotation: 0 },
    ],
  }
  const resolved = resolveLayoutSlots(layout, [
    { id: '1', code: 'a01', occupied: true },
    { id: '2', code: 'X99', occupied: false },
  ])
  assert.equal(resolved[0].slot.occupied, true)
  assert.equal(resolved[1].slot.code, 'A02')
  assert.equal(resolved[1].slot.occupied, false)
})

test('sortAreasByAvailability and pickRecommendedArea prioritize available slots and handle all-full', () => {
  const mixed = [
    { id: 'full', status: 'Penuh', availableSlots: 0, totalSlots: 24 },
    { id: 'small', status: 'Tersedia', availableSlots: 12, totalSlots: 20 },
    { id: 'big', status: 'Tersedia', availableSlots: 12, totalSlots: 60 },
    { id: 'top', status: 'Tersedia', availableSlots: 28, totalSlots: 80 },
  ]
  const sorted = sortAreasByAvailability(mixed)
  assert.deepEqual(
    sorted.map((a) => a.id),
    ['top', 'small', 'big', 'full'],
  )
  assert.equal(pickRecommendedArea(mixed)?.id, 'top')
  assert.equal(
    pickRecommendedArea([{ id: 'x', status: 'Penuh', availableSlots: 0, totalSlots: 24 }]),
    null,
  )
})
