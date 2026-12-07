import { memo } from 'react'
import {
  ChartBarLineIcon,
  Home09Icon,
  MapsLocation01Icon,
  UserIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { GlassLens } from '@/components/liquid-glass/glass-lens'

export type NavTab = 'beranda' | 'peta' | 'tren' | 'akun'

type TabItem = {
  id: NavTab
  label: string
  icon: typeof Home09Icon
}

const TABS: readonly TabItem[] = [
  { id: 'beranda', label: 'Beranda', icon: Home09Icon },
  { id: 'peta', label: 'Peta', icon: MapsLocation01Icon },
  { id: 'tren', label: 'Jam Sibuk', icon: ChartBarLineIcon },
  { id: 'akun', label: 'Akun', icon: UserIcon },
]

export type BottomNavProps = {
  activeTab: NavTab
  onTabChange: (tab: NavTab) => void
}

export const BottomNav = memo(function BottomNav({
  activeTab,
  onTabChange,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 inset-x-0 z-[var(--z-sticky)] mx-auto max-w-[430px] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div className="pointer-events-auto rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)]/95 p-1.5 shadow-[var(--shadow-dock)]">
        <SegmentedControl<NavTab>
          aria-label="Tab utama"
          value={activeTab}
          onValueChange={(next) => {
            if (next !== null) onTabChange(next)
          }}
          data-glass-host=""
          className="relative isolate grid w-full grid-cols-4 items-center gap-1"
        >
          <GlassLens value={activeTab} />
          {TABS.map((tab) => {
            const selected = tab.id === activeTab
            return (
              <SegmentedControlItem
                key={tab.id}
                value={tab.id}
                className={`relative flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-full px-1 py-1.5 select-none outline-none transition-colors duration-200 [[data-glass-moving]_&]:transition-none ${
                  selected
                    ? 'text-[var(--color-accent)] [[data-glass-traveling]_&]:text-[var(--color-ink-2)]'
                    : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
                }`}
              >
                {selected && (
                  <span
                    data-glass-highlight=""
                    className="absolute inset-0 rounded-full bg-[var(--color-surface)] transition-opacity duration-200 [[data-glass-moving]_&]:opacity-0"
                  />
                )}
                <span className="relative z-20 flex flex-col items-center justify-center gap-0.5">
                  <HugeiconsIcon
                    icon={tab.icon}
                    size={19}
                    strokeWidth={selected ? 2.1 : 1.75}
                  />
                  <span className="text-[11px] font-semibold leading-none tracking-[-0.01em] whitespace-nowrap">
                    {tab.label}
                  </span>
                </span>
              </SegmentedControlItem>
            )
          })}
        </SegmentedControl>
      </div>
    </nav>
  )
})
