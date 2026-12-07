import { useState } from 'react'
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  CustomerSupportIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { GlassButton } from '@/components/liquid-glass'

const FAQ_ITEMS = [
  {
    id: 'status',
    question: 'Bagaimana membaca status slot parkir?',
    answer:
      'Hijau (Tersedia) berarti lebih dari 25% slot masih kosong, Kuning (Hampir Penuh) berarti sisa 1%–25%, dan Merah (Penuh) berarti seluruh slot terisi.',
  },
  {
    id: 'map3d',
    question: 'Bagaimana cara ganti ke Peta 3D?',
    answer:
      'Buka tab Peta di navigasi bawah, lalu ketuk tombol 2D / 3D di pojok kanan atas layar. Pilihan terakhir Anda tersimpan otomatis.',
  },
  {
    id: 'privacy',
    question: 'Apakah kata sandi akun saya disimpan?',
    answer:
      'Tidak. Aplikasi hanya menyimpan NIM dan nama mahasiswa untuk sesi aktif tanpa menyimpan kata sandi Unmul Anda.',
  },
]

export function PusatBantuanView({
  onBack,
  onOpenAdminSupport,
}: {
  onBack: () => void
  onOpenAdminSupport: () => void
}) {
  const [openId, setOpenId] = useState('status')

  return (
    <div className="px-4 pt-5 pb-16">
      <header className="flex items-center gap-3">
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
            Pusat Bantuan
          </h1>
        </div>
      </header>

      <section className="mt-6 rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-bold text-[var(--color-ink)]">
          Pertanyaan Umum
        </h2>

        <div className="mt-2 divide-y divide-[var(--color-rule-soft)]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id
            return (
              <div key={item.id} className="py-2">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? '' : item.id)}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 text-left"
                >
                  <span className="text-sm font-bold text-[var(--color-ink)]">
                    {item.question}
                  </span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={16}
                    className={`shrink-0 text-[var(--color-accent)] transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-2 text-xs leading-relaxed text-[var(--color-ink-2)]">
                    {item.answer}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <button
        type="button"
        onClick={onOpenAdminSupport}
        className="mt-5 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-5 text-sm font-bold text-[var(--color-accent-ink)] whitespace-nowrap hover:bg-[var(--color-accent-hover)]"
      >
        <HugeiconsIcon icon={CustomerSupportIcon} size={18} />
        <span>Hubungi Administrator</span>
      </button>
    </div>
  )
}
