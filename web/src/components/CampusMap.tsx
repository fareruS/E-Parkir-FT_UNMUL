import { memo, useState } from 'react'
import {
  Add01Icon,
  Compass01Icon,
  MinusSignIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '@/components/liquid-glass'
import { getStatusTokenClasses } from '@/data/parkingData'
import type { MapMode, ParkingArea, VehicleFilter } from '@/types/parking'

interface ZoneGeometry {
  areaId: string
  points: string
  stallLines: [number, number, number, number][]
  badgeLeftPct: `${number}%`
  badgeTopPct: `${number}%`
}

// Presisi 6 area parkir FT Unmul (Gedung C kiri-atas, Gedung D kanan-atas, Masjaya kanan-bawah)
const ZONE_GEOMETRIES: ZoneGeometry[] = [
  {
    areaId: 'gedung-c-motor',
    points: '128,36 140,48 86,96 106,138 148,144 144,160 94,154 54,110 56,70 100,32',
    stallLines: [
      [74, 62, 82, 70],
      [62, 78, 72, 85],
      [58, 98, 69, 98],
      [74, 126, 83, 119],
      [106, 149, 108, 139],
      [126, 154, 128, 143],
    ],
    badgeLeftPct: '20%',
    badgeTopPct: '29%',
  },
  {
    areaId: 'gedung-c-mobil',
    points: '138,100 160,122 126,154 104,132',
    stallLines: [
      [120, 117, 130, 127],
      [130, 108, 140, 118],
      [111, 126, 121, 136],
    ],
    badgeLeftPct: '37%',
    badgeTopPct: '42%',
  },
  {
    areaId: 'gedung-d-motor',
    points: '176,104 196,88 224,122 204,138',
    stallLines: [
      [184, 98, 193, 91],
      [194, 110, 203, 103],
      [204, 122, 213, 115],
    ],
    badgeLeftPct: '56%',
    badgeTopPct: '35%',
  },
  {
    areaId: 'gedung-d-mobil',
    points: '244,104 294,134 276,154 266,146 250,164 226,142',
    stallLines: [
      [242, 114, 234, 123],
      [256, 124, 248, 133],
      [272, 134, 264, 143],
    ],
    badgeLeftPct: '74%',
    badgeTopPct: '43%',
  },
  {
    areaId: 'masjaya-motor',
    points: '204,164 222,180 176,226 158,210',
    stallLines: [
      [194, 174, 203, 182],
      [182, 186, 191, 194],
      [170, 198, 179, 206],
    ],
    badgeLeftPct: '52%',
    badgeTopPct: '62%',
  },
  {
    areaId: 'masjaya-mobil',
    points: '264,208 282,226 236,272 218,254',
    stallLines: [
      [254, 218, 263, 226],
      [242, 230, 251, 238],
      [230, 242, 239, 250],
    ],
    badgeLeftPct: '72%',
    badgeTopPct: '76%',
  },
]

function HippedRoofBuilding({
  cx,
  cy,
  width,
  height,
  rotateDeg,
  title,
  is3d,
}: {
  cx: number
  cy: number
  width: number
  height: number
  rotateDeg: number
  title: string
  is3d: boolean
}) {
  const x = cx - width / 2
  const y = cy - height / 2
  const ridgeInset = height * 0.48
  const rx1 = x + ridgeInset
  const rx2 = x + width - ridgeInset

  return (
    <g>
      <g transform={`rotate(${rotateDeg} ${cx} ${cy})`}>
        {/* Building ground extrusion shadow (stronger in 3D isometric mode) */}
        <rect
          x={x + (is3d ? 5 : 3)}
          y={y + (is3d ? 8 : 4)}
          width={width}
          height={height}
          rx="6"
          fill="var(--color-ink)"
          fillOpacity={is3d ? 0.24 : 0.14}
        />
        {/* Solid architectural roof body (no SVG gradients per Hallmark) */}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx="6"
          fill="var(--color-map-roof)"
          stroke="var(--color-ink)"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
        <line
          x1={rx1}
          y1={cy}
          x2={rx2}
          y2={cy}
          stroke="var(--color-surface)"
          strokeOpacity="0.34"
          strokeWidth="1.4"
        />
        <line
          x1={x + 3}
          y1={y + 3}
          x2={rx1}
          y2={cy}
          stroke="var(--color-surface)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <line
          x1={x + 3}
          y1={y + height - 3}
          x2={rx1}
          y2={cy}
          stroke="var(--color-surface)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <line
          x1={x + width - 3}
          y1={y + 3}
          x2={rx2}
          y2={cy}
          stroke="var(--color-surface)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <line
          x1={x + width - 3}
          y1={y + height - 3}
          x2={rx2}
          y2={cy}
          stroke="var(--color-surface)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
      </g>
      <text
        x={cx}
        y={cy + 3.5}
        fill="var(--color-accent-ink)"
        fontSize="10"
        fontWeight="700"
        textAnchor="middle"
      >
        {title}
      </text>
    </g>
  )
}

export const CampusMap = memo(function CampusMap({
  areas,
  selectedAreaId,
  onSelectArea,
  vehicleFilter,
  mapMode,
  isExpanded = false,
  dockOpen = false,
  bottomControlClass = 'bottom-3',
}: {
  areas: ParkingArea[]
  selectedAreaId: string
  onSelectArea: (areaId: string) => void
  vehicleFilter: VehicleFilter
  mapMode: MapMode
  isExpanded?: boolean
  dockOpen?: boolean
  bottomControlClass?: string
}) {
  const [zoom, setZoom] = useState(1)
  const areaById = new Map(areas.map((a) => [a.id, a]))
  const is3d = mapMode === '3d'

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--color-map-ground)]">
      {/* Top-left compass & vehicle filter indicator (hidden in fullscreen where top bar lives) */}
      {!isExpanded && (
        <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)]/92 px-2.5 py-1 text-[11px] font-semibold text-[var(--color-ink)]">
            <HugeiconsIcon
              icon={Compass01Icon}
              size={13}
              className="text-[var(--color-accent)]"
            />
            U
          </span>
          {vehicleFilter !== 'all' && (
            <span className="inline-flex items-center rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)]/92 px-2.5 py-1 text-[11px] font-semibold capitalize text-[var(--color-ink)]">
              {vehicleFilter}
            </span>
          )}
        </div>
      )}

      {/* Bottom-left compact legend */}
      <div
        className={`pointer-events-none absolute left-3 z-20 flex items-center gap-2.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)]/92 px-3 py-1 transition-[bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${bottomControlClass}`}
      >
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--color-ink)]">
          <span className="h-2 w-2 rounded-full bg-[var(--color-ok)]" />
          Luang
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--color-ink)]">
          <span className="h-2 w-2 rounded-full bg-[var(--color-warn)]" />
          Hampir
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--color-ink)]">
          <span className="h-2 w-2 rounded-full bg-[var(--color-full)]" />
          Penuh
        </span>
      </div>

      {/* Bottom-right Liquid Glass zoom controls */}
      <GlassButtonGroup
        aria-label="Kontrol zoom peta"
        material="clear"
        size="sm"
        className={`absolute right-3 z-20 transition-[bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${bottomControlClass}`}
      >
        <GlassButtonGroupItem
          onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
          disabled={zoom <= 1}
          aria-label="Perkecil peta"
          className="px-2.5 text-[var(--color-ink)]"
        >
          <HugeiconsIcon icon={MinusSignIcon} size={14} strokeWidth={2.2} />
        </GlassButtonGroupItem>
        {zoom > 1 && (
          <>
            <GlassButtonGroupSeparator />
            <GlassButtonGroupItem
              onClick={() => setZoom(1)}
              aria-label="Reset zoom peta"
              className="tnum px-2.5 text-[11px] font-bold text-[var(--color-accent)]"
            >
              {zoom.toFixed(2).replace(/\.00$/, '')}x
            </GlassButtonGroupItem>
          </>
        )}
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem
          onClick={() => setZoom((z) => Math.min(1.75, Number((z + 0.25).toFixed(2))))}
          disabled={zoom >= 1.75}
          aria-label="Perbesar peta"
          className="px-2.5 text-[var(--color-accent)]"
        >
          <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={2.2} />
        </GlassButtonGroupItem>
      </GlassButtonGroup>

      {/* Map viewport with clean architectural transform for 2D/3D and zoom */}
      <div
        className={
          isExpanded
            ? dockOpen
              ? 'relative flex h-full w-full items-center justify-center overflow-hidden pt-14 pb-[230px]'
              : 'relative flex h-full w-full items-center justify-center overflow-hidden'
            : 'relative h-full w-full overflow-hidden'
        }
      >
        <div
          className="relative h-full w-full origin-center transition-transform duration-300 ease-[var(--ease-out)]"
          style={{
            transform: is3d
              ? `perspective(820px) rotateX(26deg) scale(${(zoom * 0.96).toFixed(3)})`
              : `scale(${zoom})`,
          }}
        >
          <svg
            viewBox="0 0 360 320"
            className="h-full w-full select-none"
            aria-label="Peta Kampus Fakultas Teknik Universitas Mulawarman"
          >
            <rect x="0" y="0" width="360" height="320" fill="var(--color-map-ground)" />

            {/* Campus green zones */}
            <path
              d="M 196 0 L 360 0 L 360 220 Q 320 205 298 158 Q 280 112 228 48 Z"
              fill="var(--color-map-grass)"
            />
            <path
              d="M 0 10 L 54 14 Q 44 102 42 190 L 0 218 Z"
              fill="var(--color-map-grass)"
            />

            {/* Neighboring buildings */}
            <rect
              x="104"
              y="4"
              width="48"
              height="24"
              rx="4"
              fill="var(--color-rule-soft)"
              stroke="var(--color-rule)"
              strokeWidth="1"
            />
            <rect
              x="90"
              y="186"
              width="44"
              height="22"
              rx="4"
              fill="var(--color-rule-soft)"
              stroke="var(--color-rule)"
              strokeWidth="1"
            />
            <rect
              x="90"
              y="214"
              width="36"
              height="42"
              rx="4"
              fill="var(--color-rule-soft)"
              stroke="var(--color-rule)"
              strokeWidth="1"
            />
            <g transform="rotate(-22 318 258)">
              <rect
                x="294"
                y="240"
                width="46"
                height="34"
                rx="3"
                fill="var(--color-rule-soft)"
                stroke="var(--color-rule)"
                strokeWidth="1"
              />
              <line
                x1="317"
                y1="242"
                x2="317"
                y2="272"
                stroke="var(--color-rule)"
                strokeWidth="1"
              />
            </g>

            {/* Central Courtyard */}
            <path
              d="M 110 156 Q 155 130 198 122 Q 230 132 214 166 Q 194 196 184 260 L 154 262 Q 156 198 134 172 Z"
              fill="var(--color-paper-2)"
            />

            {/* Internal perimeter roads */}
            <path
              d="M 24 0 L 24 288 M 24 44 L 84 36"
              fill="none"
              stroke="var(--color-map-road-edge)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M 24 0 L 24 288 M 24 44 L 84 36"
              fill="none"
              stroke="var(--color-map-road)"
              strokeWidth="12"
              strokeLinecap="round"
            />

            {/* Courtyard driveways */}
            <path
              d="M 168 264 L 164 214 Q 162 178 144 156 M 164 202 Q 178 164 202 142 Q 228 122 256 142 M 184 176 L 204 164"
              fill="none"
              stroke="var(--color-map-road-edge)"
              strokeWidth="13"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 168 264 L 164 214 Q 162 178 144 156 M 164 202 Q 178 164 202 142 Q 228 122 256 142 M 184 176 L 204 164"
              fill="none"
              stroke="var(--color-map-road)"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Campus pond */}
            <path
              d="M 198 318 Q 204 274 236 266 Q 266 260 278 318 Z"
              fill="var(--color-map-pond)"
              stroke="var(--color-complement)"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />

            {/* Jl. Sambaliung */}
            <path
              d="M -8 294 L 24 288 Q 108 278 172 260 Q 214 252 246 274 L 284 316"
              fill="none"
              stroke="var(--color-map-road-edge)"
              strokeWidth="20"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M -8 294 L 24 288 Q 108 278 172 260 Q 214 252 246 274 L 284 316"
              fill="none"
              stroke="var(--color-map-road)"
              strokeWidth="17"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M -8 294 L 24 288 Q 108 278 172 260 Q 214 252 246 274 L 284 316"
              fill="none"
              stroke="var(--color-surface)"
              strokeOpacity="0.7"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <text
              x="110"
              y="281"
              fill="var(--color-ink)"
              fontSize="8.5"
              fontWeight="700"
              textAnchor="middle"
            >
              Jl. Sambaliung
            </text>
            <text
              x="261"
              y="292"
              fill="var(--color-ink)"
              fontSize="7.5"
              fontWeight="700"
              textAnchor="middle"
              transform="rotate(42 261 292)"
            >
              Jl. Sambaliung
            </text>

            {/* 6 Interactive parking zones */}
            {ZONE_GEOMETRIES.map((zone) => {
              const area = areaById.get(zone.areaId)
              if (!area) return null
              const tokenCls = getStatusTokenClasses(area.status)
              const isSelected = area.id === selectedAreaId
              const dimmed =
                vehicleFilter !== 'all' && area.vehicle !== vehicleFilter

              return (
                <g key={zone.areaId} opacity={dimmed ? 0.35 : 1}>
                  {isSelected && (
                    <polygon
                      points={zone.points}
                      fill="none"
                      stroke="var(--color-accent)"
                      strokeOpacity="0.35"
                      strokeWidth="6"
                      strokeLinejoin="round"
                    />
                  )}
                  <polygon
                    points={zone.points}
                    fill={tokenCls.fill}
                    stroke={isSelected ? 'var(--color-accent)' : tokenCls.stroke}
                    strokeWidth={isSelected ? 2.4 : 1.5}
                    strokeLinejoin="round"
                  />
                  {zone.stallLines.map(([x1, y1, x2, y2], idx) => (
                    <line
                      key={idx}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={tokenCls.stroke}
                      strokeOpacity="0.45"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                  ))}
                </g>
              )
            })}

            {/* 3 Faculty buildings */}
            <HippedRoofBuilding
              cx={112}
              cy={94}
              width={82}
              height={52}
              rotateDeg={-42}
              title="Gedung C"
              is3d={is3d}
            />
            <HippedRoofBuilding
              cx={224}
              cy={90}
              width={86}
              height={48}
              rotateDeg={43}
              title="Gedung D"
              is3d={is3d}
            />
            <HippedRoofBuilding
              cx={226}
              cy={212}
              width={88}
              height={46}
              rotateDeg={-42}
              title="Masjaya"
              is3d={is3d}
            />

            {/* Main gate entrance marker */}
            <circle
              cx="168"
              cy="262"
              r="4.5"
              fill="var(--color-accent)"
              stroke="var(--color-surface)"
              strokeWidth="1.5"
            />
          </svg>

          {/* Interactive capacity pin buttons */}
          {ZONE_GEOMETRIES.map((zone) => {
            const area = areaById.get(zone.areaId)
            if (!area) return null
            const isSelected = area.id === selectedAreaId
            const tokenCls = getStatusTokenClasses(area.status)
            const dimmed =
              vehicleFilter !== 'all' && area.vehicle !== vehicleFilter

            return (
              <button
                key={zone.areaId}
                type="button"
                onClick={() => onSelectArea(area.id)}
                aria-pressed={isSelected}
                aria-label={`${area.shortName}, ${area.availableSlots} dari ${area.totalSlots} tersedia (${area.status})`}
                style={{ left: zone.badgeLeftPct, top: zone.badgeTopPct }}
                className={`tnum absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border px-2 py-1 text-[11px] font-bold leading-none whitespace-nowrap shadow-[var(--shadow-card)] transition-transform duration-150 hover:scale-105 ${
                  dimmed ? 'opacity-45' : 'opacity-100'
                } ${
                  isSelected
                    ? 'z-10 border-[var(--color-surface)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] scale-105'
                    : 'border-[var(--color-rule)] bg-[var(--color-surface)]/95 text-[var(--color-ink)]'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {!isSelected && (
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${tokenCls.dot}`}
                    />
                  )}
                  <span>{area.availableSlots}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
})
