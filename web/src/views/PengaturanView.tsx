import {
  ArrowRight01Icon,
  CustomerSupportIcon,
  HelpCircleIcon,
  InformationCircleIcon,
  Logout01Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { GlassTabs } from '@/components/liquid-glass'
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

const THEME_OPTIONS = [
  { value: 'light' as ThemeMode, label: 'Terang' },
  { value: 'dark' as ThemeMode, label: 'Gelap' },
  { value: 'system' as ThemeMode, label: 'Sistem' },
] as const

const VEHICLE_OPTIONS = [
  { value: 'all' as VehicleFilter, label: 'Semua' },
  { value: 'motor' as VehicleFilter, label: 'Motor' },
  { value: 'mobil' as VehicleFilter, label: 'Mobil' },
] as const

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
    <div className="mx-auto max-w-[580px] px-5 pt-8 pb-36 sm:px-8 sm:pt-12">
      <header>
        <p className="text-xs font-medium text-[var(--color-ink-2)]">
          Akun &amp; Preferensi
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.75rem]">
          Pengaturan
        </h1>
      </header>

      {/* Profile Card */}
      <section
        aria-label="Identitas mahasiswa"
        className="mt-7 rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
      >
        <div className="flex items-center gap-3.5">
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
            <p className="mt-0.5 truncate text-xs font-semibold text-[var(--color-accent)]">
              {user?.faculty ?? 'Fakultas Teknik UNMUL'}
            </p>
          </div>
        </div>
      </section>

      {/* Appearance & Map Settings */}
      <section className="mt-6 rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 className="text-sm font-bold text-[var(--color-ink)]">
          Tampilan &amp; Kendaraan
        </h2>

        <div className="mt-4">
          <p className="mb-2.5 text-xs font-medium text-[var(--color-ink-2)]">
            Tema Warna
          </p>
          <GlassTabs<ThemeMode>
            aria-label="Pilih tema warna"
            size="md"
            value={themeMode}
            onValueChange={setThemeMode}
            options={THEME_OPTIONS}
            highlightClassName="bg-[var(--color-surface)]"
            className="w-full justify-between border border-[var(--color-rule)] bg-[var(--color-paper-2)] [&>*]:flex-1"
          />
        </div>

        <div className="mt-5 border-t border-[var(--color-rule-soft)] pt-5">
          <p className="mb-2.5 text-xs font-medium text-[var(--color-ink-2)]">
            Filter Kendaraan Bawaan
          </p>
          <GlassTabs<VehicleFilter>
            aria-label="Filter kendaraan bawaan"
            size="md"
            value={defaultVehicle}
            onValueChange={setDefaultVehicle}
            options={VEHICLE_OPTIONS}
            highlightClassName="bg-[var(--color-surface)]"
            className="w-full justify-between border border-[var(--color-rule)] bg-[var(--color-paper-2)] [&>*]:flex-1"
          />
        </div>

        <div className="mt-5 border-t border-[var(--color-rule-soft)] pt-5 [&>div]:flex [&>div]:w-full [&>div]:justify-between">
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
      <section className="mt-6 overflow-hidden rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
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
            className={`flex min-h-[58px] w-full cursor-pointer items-center justify-between gap-3 px-5 text-left transition-colors duration-150 hover:bg-[var(--color-paper-2)]/70 ${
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

      {/* Sign out with Liquid Glass Trigger & Alert Dialog */}
      <div className="mt-7">
        <GlassDialog alert>
          <GlassDialogTrigger
            material="tinted"
            size="lg"
            icon={<HugeiconsIcon icon={Logout01Icon} size={17} strokeWidth={2.2} />}
            iconPosition="start"
            className="w-full bg-[var(--color-full-bg)] font-bold text-[var(--color-full)]"
          >
            Keluar dari Akun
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
