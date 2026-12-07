import {
  ArrowRight01Icon,
  CustomerSupportIcon,
  HelpCircleIcon,
  InformationCircleIcon,
  Logout01Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from '@/components/liquid-glass/glass-dialog'
import { useApp } from '@/context/AppContext'
import type { ThemeMode, VehicleFilter } from '@/types/parking'

export type SettingsSubPage = 'pusat-bantuan' | 'hubungi-admin' | 'tentang'

const THEME_OPTIONS: readonly { id: ThemeMode; label: string }[] = [
  { id: 'light', label: 'Terang' },
  { id: 'dark', label: 'Gelap' },
  { id: 'system', label: 'Sistem' },
]

const VEHICLE_OPTIONS: readonly { id: VehicleFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'motor', label: 'Motor' },
  { id: 'mobil', label: 'Mobil' },
]

export function PengaturanView({
  onNavigateSubPage,
}: {
  onNavigateSubPage: (sub: SettingsSubPage) => void
}) {
  const {
    user,
    isDark,
    themeMode,
    setThemeMode,
    mapMode,
    setMapMode,
    defaultVehicle,
    setDefaultVehicle,
    logout,
  } = useApp()

  /* shortcut: Switch color prop forbids CSS vars; matches --color-accent in light/dark */
  const accentHex = isDark ? '#EC6B2B' : '#C9470C'

  return (
    <div className="px-4 pt-5 pb-32">
      <header>
        <p className="text-xs font-medium text-[var(--color-ink-2)]">
          Akun &amp; Preferensi
        </p>
        <h1 className="mt-0.5 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)]">
          Pengaturan
        </h1>
      </header>

      {/* Profile Card */}
      <section
        aria-label="Identitas mahasiswa"
        className="mt-5 rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-base font-extrabold text-[var(--color-accent)]">
            {(user?.name ?? 'M').slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[var(--color-ink)]">
              {user?.name ?? 'Mahasiswa UNMUL'}
            </h2>
            <p className="tnum text-xs font-medium text-[var(--color-ink-2)]">
              NIM {user?.nim ?? '—'}
            </p>
            <p className="mt-0.5 truncate text-xs text-[var(--color-accent)] font-semibold">
              {user?.faculty ?? 'Fakultas Teknik UNMUL'}
            </p>
          </div>
        </div>
      </section>

      {/* Appearance & Map Settings */}
      <section className="mt-5 rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)]">
        <h2 className="text-sm font-bold text-[var(--color-ink)]">
          Tampilan &amp; Kendaraan
        </h2>

        <div className="mt-3">
          <p className="text-xs font-medium text-[var(--color-ink-2)]">
            Tema Warna
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {THEME_OPTIONS.map((t) => {
              const active = themeMode === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setThemeMode(t.id)}
                  className={`min-h-[40px] cursor-pointer rounded-full border text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                      : 'border-[var(--color-rule)] bg-[var(--color-paper-2)]/60 text-[var(--color-ink-2)]'
                  }`}
                >
                  {t.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-4 border-t border-[var(--color-rule-soft)] pt-4">
          <p className="text-xs font-medium text-[var(--color-ink-2)]">
            Filter Kendaraan Bawaan
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {VEHICLE_OPTIONS.map((v) => {
              const active = defaultVehicle === v.id
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDefaultVehicle(v.id)}
                  className={`min-h-[40px] cursor-pointer rounded-full border text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                      : 'border-[var(--color-rule)] bg-[var(--color-paper-2)]/60 text-[var(--color-ink-2)]'
                  }`}
                >
                  {v.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-4 border-t border-[var(--color-rule-soft)] pt-4 [&>div]:flex [&>div]:w-full [&>div]:justify-between">
          <Switch
            size="sm"
            theme={isDark ? 'dark' : 'light'}
            label="Gunakan Peta Isometrik 3D"
            labelSide="left"
            color={accentHex}
            checked={mapMode === '3d'}
            onChange={(checked) => setMapMode(checked ? '3d' : '2d')}
          />
        </div>
      </section>

      {/* Support & About Links */}
      <section className="mt-5 overflow-hidden rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
        {[
          {
            id: 'pusat-bantuan' as const,
            label: 'Pusat Bantuan (FAQ)',
            icon: HelpCircleIcon,
          },
          {
            id: 'hubungi-admin' as const,
            label: 'Hubungi Administrator',
            icon: CustomerSupportIcon,
          },
          {
            id: 'tentang' as const,
            label: 'Tentang E-Parkir FT Unmul',
            icon: InformationCircleIcon,
          },
        ].map((row, idx) => (
          <button
            key={row.id}
            type="button"
            onClick={() => onNavigateSubPage(row.id)}
            className={`flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 px-4 text-left transition-colors duration-150 hover:bg-[var(--color-paper-2)]/70 ${
              idx > 0 ? 'border-t border-[var(--color-rule-soft)]' : ''
            }`}
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-[var(--color-ink)] whitespace-nowrap">
              <HugeiconsIcon
                icon={row.icon}
                size={18}
                className="text-[var(--color-accent)]"
              />
              {row.label}
            </span>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={16}
              className="text-[var(--color-ink-2)]"
            />
          </button>
        ))}
      </section>

      {/* Sign out with Liquid Glass Alert Dialog */}
      <div className="mt-6">
        <GlassDialog alert>
          <GlassDialogTrigger asChild>
            <button
              type="button"
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--color-full)]/35 bg-[var(--color-full-bg)] px-5 text-sm font-bold text-[var(--color-full)] whitespace-nowrap"
            >
              <HugeiconsIcon icon={Logout01Icon} size={17} strokeWidth={2.2} />
              <span>Keluar dari Akun</span>
            </button>
          </GlassDialogTrigger>
          <GlassDialogContent>
            <GlassDialogTitle>Keluar dari sesi AIS?</GlassDialogTitle>
            <GlassDialogDescription>
              Preferensi tampilan Anda tetap tersimpan di perangkat ini.
            </GlassDialogDescription>
            <GlassDialogFooter>
              <GlassDialogClose>Batal</GlassDialogClose>
              <GlassDialogClose
                variant="destructive"
                onClick={() => void logout()}
              >
                Keluar
              </GlassDialogClose>
            </GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
      </div>
    </div>
  )
}
