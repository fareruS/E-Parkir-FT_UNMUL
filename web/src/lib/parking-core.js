const PRODI_BY_NIM_PREFIX = {
  '0901': 'Teknik Sipil',
  '0902': 'Teknik Industri',
  '0903': 'Teknik Pertambangan',
  '0904': 'Teknik Lingkungan',
  '0907': 'Teknik Elektro',
  '0908': 'Teknik Kimia',
  '0909': 'Teknik Mesin',
  '0910': 'Informatika',
  '0911': 'Sistem Informasi',
  '0912': 'Arsitektur',
}

/**
 * Derive parking status from remaining and total capacity.
 * Matches mobile app threshold: <= 0 Penuh, <= 25% Hampir Penuh, else Tersedia.
 */
export function computeAreaStatus(available, total) {
  if (available <= 0) return 'Penuh'
  if (total > 0 && available / total <= 0.25) return 'Hampir Penuh'
  return 'Tersedia'
}

export function computeCrowdLevel(pct) {
  if (pct > 75) return 'Ramai'
  if (pct >= 40) return 'Sedang'
  return 'Sepi'
}

export function resolveProdiFaculty(nim, current) {
  if (current && !current.includes('AIS')) {
    return current
  }
  const code = typeof nim === 'string' ? nim.slice(2, 6) : ''
  const prodi = PRODI_BY_NIM_PREFIX[code] ?? 'Informatika'
  return `${prodi} · Fakultas Teknik`
}

export function filterAreasByVehicle(areas, filter) {
  if (filter === 'all') return areas
  return areas.filter((a) => a.vehicle === filter)
}

function compareByAvailability(a, b) {
  if (b.availableSlots !== a.availableSlots) {
    return b.availableSlots - a.availableSlots
  }
  const ratioA = a.totalSlots > 0 ? a.availableSlots / a.totalSlots : 0
  const ratioB = b.totalSlots > 0 ? b.availableSlots / b.totalSlots : 0
  return ratioB - ratioA
}

export function sortAreasByAvailability(areas) {
  return [...areas].sort((a, b) => {
    const aFull = a.status === 'Penuh' || a.availableSlots <= 0
    const bFull = b.status === 'Penuh' || b.availableSlots <= 0
    if (aFull !== bFull) return aFull ? 1 : -1
    return compareByAvailability(a, b)
  })
}

export function pickRecommendedArea(areas) {
  const candidates = areas.filter(
    (area) => area.status !== 'Penuh' && area.availableSlots > 0,
  )
  if (candidates.length === 0) return null
  return [...candidates].sort(compareByAvailability)[0]
}

export function summarizeCapacity(areas) {
  let available = 0
  let total = 0
  let openAreas = 0
  for (const area of areas) {
    available += Math.max(0, area.availableSlots)
    total += Math.max(0, area.totalSlots)
    if (area.availableSlots > 0) openAreas += 1
  }
  const occupancyPct = total > 0 ? Math.round(((total - available) / total) * 100) : 0
  return { available, total, openAreas, occupancyPct }
}

export function resolveLayoutSlots(layout, apiSlots) {
  const byCode = new Map()
  for (const s of apiSlots) {
    byCode.set(s.code.trim().toUpperCase(), s)
  }
  return layout.slots.map((layoutSlot, index) => {
    const normalizedCode = layoutSlot.code.trim().toUpperCase()
    const matched = byCode.get(normalizedCode) ?? apiSlots[index]
    return {
      layout: layoutSlot,
      slot: matched
        ? { ...matched, code: layoutSlot.code }
        : { id: layoutSlot.code, code: layoutSlot.code, occupied: false },
    }
  })
}
