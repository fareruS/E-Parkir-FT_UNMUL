import { ArrowLeft01Icon, ParkingAreaSquareIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { GlassButton } from '@/components/liquid-glass'

export function TentangView({ onBack }: { onBack: () => void }) {
  return (
    <div className="mx-auto max-w-[580px] px-5 pt-8 pb-20 sm:px-8 sm:pt-12">
      <header className="flex items-center gap-3.5">
        <GlassButton
          size="md"
          onClick={onBack}
          aria-label="Kembali ke Pengaturan"
          className="h-11 gap-1.5 px-3.5 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={2.2} />
          <span>Kembali</span>
        </GlassButton>
        <div>
          <p className="text-xs text-[var(--color-ink-2)]">Bantuan dan Informasi</p>
          <h1 className="text-xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)]">
            Tentang Aplikasi
          </h1>
        </div>
      </header>

      <section className="mt-8 flex flex-col items-center rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-7 text-center shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
          <HugeiconsIcon icon={ParkingAreaSquareIcon} size={32} strokeWidth={2} />
        </div>
        <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-[var(--color-ink)]">
          E-PARKIR FT Unmul
        </h2>
        <p className="tnum mt-1 text-xs font-bold text-[var(--color-accent)]">
          Versi 1.1.0 · Build 2026.12
        </p>
        <p className="mt-3 text-xs leading-relaxed text-[var(--color-ink-2)]">
          Aplikasi pemantauan ketersediaan lahan parkir untuk mahasiswa Fakultas
          Teknik Universitas Mulawarman, dilengkapi peta 2D/3D dan tren
          keramaian harian.
        </p>
      </section>

      <section className="mt-6 rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 className="text-sm font-bold text-[var(--color-ink)]">
          Cakupan 6 Area Parkir
        </h2>
        <div className="mt-3 divide-y divide-[var(--color-rule-soft)]">
          {['Parkiran Masjaya', 'Parkiran Gedung C', 'Parkiran Gedung D'].map(
            (name) => (
              <div
                key={name}
                className="flex items-center justify-between py-2.5 text-xs"
              >
                <span className="font-semibold text-[var(--color-ink)]">{name}</span>
                <span className="font-medium text-[var(--color-ink-2)]">
                  Motor &amp; Mobil
                </span>
              </div>
            ),
          )}
        </div>
      </section>
    </div>
  )
}
