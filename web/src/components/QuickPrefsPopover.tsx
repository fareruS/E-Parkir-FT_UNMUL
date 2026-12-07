import { SlidersHorizontalIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { GlassTabs } from '@/components/liquid-glass'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from '@/components/liquid-glass/glass-popover'
import { useApp } from '@/context/AppContext'
import type { VehicleFilter } from '@/types/parking'

const VEHICLES = [
  { value: 'all' as VehicleFilter, label: 'Semua' },
  { value: 'motor' as VehicleFilter, label: 'Motor' },
  { value: 'mobil' as VehicleFilter, label: 'Mobil' },
] as const

export function QuickPrefsPopover() {
  const {
    isDark,
    setThemeMode,
    mapMode,
    setMapMode,
    defaultVehicle,
    setDefaultVehicle,
  } = useApp()

  /* shortcut: Switch color prop forbids CSS vars; matches --color-accent in light/dark */
  const accentHex = isDark ? '#EC6B2B' : '#C9470C'

  return (
    <GlassPopover from="top">
      <GlassPopoverTrigger
        aria-label="Preferensi tampilan cepat"
        className="h-11 w-11 !px-0"
      >
        <HugeiconsIcon icon={SlidersHorizontalIcon} size={18} strokeWidth={2} />
      </GlassPopoverTrigger>
      <GlassPopoverContent
        over="edge"
        side="bottom"
        align="end"
        className="w-[276px] p-4"
      >
        <GlassPopoverTitle className="text-[15px] font-semibold text-[var(--color-ink)]">
          Preferensi Cepat
        </GlassPopoverTitle>
        <GlassPopoverDescription className="mt-0.5 text-xs text-[var(--color-ink-2)]">
          Sesuaikan tampilan, peta, dan kendaraan bawaan.
        </GlassPopoverDescription>

        <div className="mt-4 flex flex-col gap-3">
          <div className="[&>div]:flex [&>div]:w-full [&>div]:justify-between">
            <Switch
              size="sm"
              theme={isDark ? 'dark' : 'light'}
              label="Mode Gelap"
              labelSide="left"
              color={accentHex}
              checked={isDark}
              onChange={(checked) => setThemeMode(checked ? 'dark' : 'light')}
            />
          </div>
          <div className="[&>div]:flex [&>div]:w-full [&>div]:justify-between">
            <Switch
              size="sm"
              theme={isDark ? 'dark' : 'light'}
              label="Peta Isometrik 3D"
              labelSide="left"
              color={accentHex}
              checked={mapMode === '3d'}
              onChange={(checked) => setMapMode(checked ? '3d' : '2d')}
            />
          </div>
        </div>

        <div className="mt-4 border-t border-[var(--color-rule-soft)] pt-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-ink-2)]">
            Filter Bawaan
          </p>
          <GlassTabs<VehicleFilter>
            aria-label="Filter kendaraan bawaan"
            size="sm"
            value={defaultVehicle}
            onValueChange={setDefaultVehicle}
            options={VEHICLES}
            highlightClassName="bg-[var(--color-surface)]"
            className="w-full justify-between border border-[var(--color-rule)] bg-[var(--color-paper-2)] [&>*]:flex-1"
          />
        </div>

        <div className="mt-4 flex justify-end">
          <GlassPopoverClose variant="solid">Selesai</GlassPopoverClose>
        </div>
      </GlassPopoverContent>
    </GlassPopover>
  )
}
