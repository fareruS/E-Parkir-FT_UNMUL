// Single source of truth for FT UNMUL campus building footprints and parking zones.
// Coordinates in meters; +X = East, +Z = South (toward Jl. Sambaliung), +Y = Up.

export const STALL_DIMS = {
  car: { width: 2.6, length: 5.2 },
  moto: { width: 0.9, length: 2.2 },
};

export const BUILDINGS = [
  {
    id: 'lecture',
    name: 'Lecture Building (Prodi Sistem Informasi)',
    x: -22.5,
    z: -20.5,
    rotY: 0.785, // 45 deg chevron: front SE face (+local Z) faces courtyard SE
    width: 34,
    depth: 18,
    height: 14.5,
  },
  {
    id: 'laboratory',
    name: 'Laboratory Building (Informatika)',
    x: 22.5,
    z: -20.5,
    rotY: -0.785, // -45 deg chevron: front SW face (+local Z) faces courtyard SW
    width: 34,
    depth: 18,
    height: 14.5,
  },
  {
    id: 'masjaya',
    name: 'Gedung Prof. Dr. H. Masjaya, M.Si (UNMUL HUB / ICT)',
    x: 31.5,
    z: 25.5,
    rotY: -0.785, // SW grand gable face (+local Z) points SSW toward Jl. Sambaliung
    width: 19,
    depth: 30,
    height: 14.2,
  },
];

// Central staircase & porch connecting Lecture and Laboratory buildings
export const CENTRAL_STAIR = {
  x: 0,
  z: -15.5,
  width: 13.6,
  depth: 13,
};

// Masjaya front staircase footprint (+local Z side of Masjaya)
export const MASJAYA_STAIR = {
  parentBuilding: 'masjaya',
  localX: 0,
  localZ: 19.5,
  width: 13.4,
  depth: 9.2,
};

// Context buildings (FK Unmul west of entrance driveway, Ruang Serbaguna N, Rumah Genset NE)
export const CONTEXT_BUILDINGS = [
  { id: 'perpus', name: 'Perpustakaan FK Unmul', x: -33.5, z: 16.5, rotY: 0, width: 26, depth: 9, height: 8.5 },
  { id: 'cbt', name: 'Ruang CBT FK Unmul', x: -36.0, z: 37, rotY: 0, width: 28, depth: 20, height: 8.5 },
  { id: 'serbaguna', name: 'Ruang Serbaguna FK Unmul', x: -38.5, z: -58.5, rotY: 0, width: 23, depth: 16, height: 9.2 },
  { id: 'genset', name: 'Rumah Genset & Gardu', x: 47.41, z: -7.38, rotY: -0.785, width: 14, depth: 6.5, height: 4.2 },
  { id: 'kantin-1', name: 'Kantin FT 1', x: 63.46, z: 10.21, rotY: -0.785, width: 5.2, depth: 4.6, height: 3.4 },
  { id: 'kantin-2', name: 'Kantin FT 2', x: 67.7, z: 14.45, rotY: -0.785, width: 5.2, depth: 4.6, height: 3.4 },
  { id: 'pompa-belakang', name: 'Rumah Pompa & Utilitas FT', x: 7.5, z: -46.2, rotY: 0, width: 16.0, depth: 11.6, height: 4.2 },
];

export const SITE_PROPS = {
  shelterCanopy: { x: -18.6, z: -51.5, rotY: 0, width: 16.0, depth: 4.8 },
  plnTransformer: { x: 53.98, z: -0.1, rotY: -0.785, width: 4.6, depth: 1.5 },
  canteenSitting: { x: 61.48, z: 16.44, rotY: -0.785, width: 11.4, depth: 4.6 },
  gazeboPlatform: { x: -6.2, z: -46.6, rotY: 0, width: 7.6, depth: 10.6 },
};

// Parking zone definitions matching satellite markup:
// - 3 CAR zones in the middle courtyard
// - 3 MOTORBIKE zones on the outer perimeter (way denser)
export const PARKING_ZONES = [
  {
    id: 'car-lecture',
    name: 'Parkir Mobil — Lecture Building',
    type: 'car',
    description: 'Courtyard car bays directly in front of the Lecture Building SE facade.',
    occupancyRate: 0.78,
    cameraPreset: { pos: [-6, 18, 12], target: [-15, 1, -10] },
    strips: [
      {
        parent: 'lecture',
        localCenterX: -5.2,
        localCenterZ: 13.4,
        localRotY: 0,
        count: 8,
        rows: 1,
        pitch: 2.8,
        rowGap: 0,
      },
    ],
  },
  {
    id: 'car-lab',
    name: 'Parkir Mobil — Laboratory Building',
    type: 'car',
    description: 'Courtyard car bays directly in front of the Laboratory Building SW facade.',
    occupancyRate: 0.78,
    cameraPreset: { pos: [6, 18, 12], target: [15, 1, -10] },
    strips: [
      {
        parent: 'laboratory',
        localCenterX: 5.2,
        localCenterZ: 13.4,
        localRotY: 0,
        count: 8,
        rows: 1,
        pitch: 2.8,
        rowGap: 0,
      },
    ],
  },
  {
    id: 'car-masjaya',
    name: 'Parkir Mobil — Gedung Masjaya / ICT',
    type: 'car',
    description: 'Middle courtyard car strip along the NW flank of Gedung Prof. Dr. H. Masjaya.',
    occupancyRate: 0.75,
    cameraPreset: { pos: [-2, 18, 30], target: [22, 1, 14] },
    strips: [
      {
        parent: 'masjaya',
        localCenterX: -13.8,
        localCenterZ: 2.0,
        localRotY: Math.PI / 2,
        count: 8,
        rows: 1,
        pitch: 2.6,
        rowGap: 0,
      },
    ],
  },
  {
    id: 'moto-lecture-wrap',
    name: 'Parkir Motor — Keliling Lecture Building',
    type: 'moto',
    description:
      'Motorbike lot around Lecture Building: 4 parallel NW rows (wall row, middle double row, outer row) separated by compact driving aisles, SW wall row, and outer West/Perpustakaan border rows.',
    occupancyRate: 0.81,
    cameraPreset: { pos: [-62, 26, -6], target: [-35, 1, -20] },
    strips: [
      // A1: NW wall row right outside the Daikin chillers
      {
        parent: 'lecture',
        localCenterX: 1.5,
        localCenterZ: -11.6,
        localRotY: 0,
        count: 26,
        rows: 1,
        pitch: 0.95,
        rowGap: 0,
      },
      // A2: NW middle double row (two red lines separated from A1 & A3 by driving aisles)
      {
        parent: 'lecture',
        localCenterX: 1.5,
        localCenterZ: -17.3,
        localRotY: 0,
        count: 26,
        rows: 2,
        pitch: 0.95,
        rowGap: 2.5,
      },
      // A3: NW outer single row
      {
        parent: 'lecture',
        localCenterX: 0.5,
        localCenterZ: -23.0,
        localRotY: 0,
        count: 26,
        rows: 1,
        pitch: 0.95,
        rowGap: 0,
      },
      // B: SW wall row right along Lecture Building SW facade
      {
        parent: 'lecture',
        localCenterX: -19.1,
        localCenterZ: 0.0,
        localRotY: Math.PI / 2,
        count: 16,
        rows: 1,
        pitch: 0.95,
        rowGap: 0,
      },
      // B2: Outer West edge row hugging East curb of the N-S West pathway up to A3
      {
        parent: 'lecture',
        localCenterX: -27.05,
        localCenterZ: -11.84,
        localRotY: 0.785,
        count: 32,
        rows: 1,
        pitch: 0.95,
        rowGap: 0,
      },
      // C: Outer South edge row spanning SW apron corner across Perpustakaan FK north wall
      {
        parent: 'lecture',
        localCenterX: -29.27,
        localCenterZ: 13.72,
        localRotY: -0.785,
        count: 26,
        rows: 1,
        pitch: 0.95,
        rowGap: 0,
      },
    ],
  },
  {
    id: 'moto-ict-ne',
    name: 'Parkir Motor — Koridor Timur Laut ICT',
    type: 'moto',
    description:
      'Motorbike pocket starting immediately after the gap between Laboratory SE and Gedung Masjaya NW, wrapping into the L-shaped NE court.',
    occupancyRate: 0.8,
    cameraPreset: { pos: [54, 30, -8], target: [36, 1, 8] },
    strips: [
      // Strip 1: Immediately after the gap along Lab SE side of the pocket
      {
        parent: 'masjaya',
        localCenterX: -18.0,
        localCenterZ: -23.2,
        localRotY: Math.PI / 2,
        count: 9,
        rows: 1,
        pitch: 0.92,
        rowGap: 0,
      },
      // Strip 2: Main inner double row starting immediately past the gap & spanning behind Masjaya NE
      {
        parent: 'masjaya',
        localCenterX: -2.5,
        localCenterZ: -19.2,
        localRotY: 0,
        count: 22,
        rows: 2,
        pitch: 0.92,
        rowGap: 2.35,
      },
      // Strip 3: Outer Genset-side double row trimmed back clear of the canteen sitting patio
      {
        parent: 'masjaya',
        localCenterX: -4.8,
        localCenterZ: -26.8,
        localRotY: 0,
        count: 17,
        rows: 2,
        pitch: 0.92,
        rowGap: 2.35,
      },
    ],
  },
  {
    id: 'moto-masjaya-se',
    name: 'Parkir Motor — Sisi Tenggara Masjaya / FKTI',
    type: 'moto',
    description: 'Two facing motorbike rows along the Masjaya wall and SE outer edge separated by a central driving aisle.',
    occupancyRate: 0.81,
    cameraPreset: { pos: [54, 22, 48], target: [36, 1, 35] },
    strips: [
      {
        parent: 'masjaya',
        localCenterX: 11.2,
        localCenterZ: 2.5,
        localRotY: Math.PI / 2,
        count: 24,
        rows: 1,
        pitch: 0.95,
        rowGap: 0,
      },
      {
        parent: 'masjaya',
        localCenterX: 17.5,
        localCenterZ: 1.5,
        localRotY: -Math.PI / 2,
        count: 23,
        rows: 1,
        pitch: 0.95,
        rowGap: 0,
      },
    ],
  },
];

export function getBuildingById(id) {
  return BUILDINGS.find((b) => b.id === id);
}

// Convert a point in building local coordinates (lx, lz) to world (wx, wz)
export function localToWorld(building, lx, lz) {
  const c = Math.cos(building.rotY);
  const s = Math.sin(building.rotY);
  return {
    x: building.x + lx * c + lz * s,
    z: building.z - lx * s + lz * c,
  };
}

// Inverse transform: world (wx, wz) into building local coordinates
export function worldToLocal(building, wx, wz) {
  const dx = wx - building.x;
  const dz = wz - building.z;
  const c = Math.cos(building.rotY);
  const s = Math.sin(building.rotY);
  return {
    x: dx * c - dz * s,
    z: dx * s + dz * c,
  };
}

// Deterministic PRNG for repeatable vehicle placement & colors
export function createRng(seed = 202604) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Generate all concrete stalls for every parking zone in world space
export function generateAllStalls() {
  const rng = createRng(42069);
  const stalls = [];
  const zonesMeta = [];

  for (const zone of PARKING_ZONES) {
    const dims = STALL_DIMS[zone.type];
    const zoneStalls = [];

    for (const strip of zone.strips) {
      const parent = getBuildingById(strip.parent);
      const rows = strip.rows || 1;

      for (let r = 0; r < rows; r++) {
        const rowOffset = rows === 1 ? 0 : (r - (rows - 1) / 2) * strip.rowGap;
        const cosStrip = Math.cos(strip.localRotY);
        const sinStrip = Math.sin(strip.localRotY);

        for (let i = 0; i < strip.count; i++) {
          const along = (i - (strip.count - 1) / 2) * strip.pitch;
          const lx = strip.localCenterX + along * cosStrip + rowOffset * sinStrip;
          const lz = strip.localCenterZ - along * sinStrip + rowOffset * cosStrip;
          const worldPos = localToWorld(parent, lx, lz);
          const faceFlip = rows === 2 && r === 0 ? Math.PI : 0;
          const rotY = parent.rotY + strip.localRotY + faceFlip;

          const occupied = rng() < zone.occupancyRate;
          const stall = {
            zoneId: zone.id,
            type: zone.type,
            x: worldPos.x,
            z: worldPos.z,
            rotY,
            width: dims.width,
            length: dims.length,
            occupied,
            colorSeed: rng(),
            jitterYaw: (rng() - 0.5) * (zone.type === 'moto' ? 0.14 : 0.05),
            jitterX: (rng() - 0.5) * (zone.type === 'moto' ? 0.1 : 0.12),
            jitterZ: (rng() - 0.5) * (zone.type === 'moto' ? 0.12 : 0.18),
          };
          stalls.push(stall);
          zoneStalls.push(stall);
        }
      }
    }

    const totalStalls = zoneStalls.length;
    const occupiedCount = zoneStalls.filter((s) => s.occupied).length;
    const areaM2 = totalStalls * dims.width * dims.length;
    zonesMeta.push({
      ...zone,
      totalStalls,
      occupiedCount,
      availableCount: totalStalls - occupiedCount,
      areaM2,
      densityPerM2: totalStalls / areaM2,
      stalls: zoneStalls,
    });
  }

  return { stalls, zonesMeta };
}
