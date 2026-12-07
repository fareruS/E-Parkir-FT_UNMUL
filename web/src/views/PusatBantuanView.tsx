import { ArrowLeft01Icon, CustomerSupportIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { GlassButton } from '@/components/liquid-glass'
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from '@/components/liquid-glass/glass-accordion'
import { SupportContactCard } from '@/views/HubungiAdminView'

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
] as const

export function PusatBantuanView({
  onBack,
  onOpenAdminSupport,
}: {
  onBack: () => void
  onOpenAdminSupport: () => void
}) {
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
            Pusat Bantuan
          </h1>
        </div>
      </header>

      <section className="mt-8">
        <h2 className="mb-4 text-base font-bold text-[var(--color-ink)]">
          Pertanyaan Umum
        </h2>

        <GlassAccordion variant="tiles" defaultValue={['status']} className="w-full">
          {FAQ_ITEMS.map((item) => (
            <GlassAccordionItem key={item.id} value={item.id}>
              <GlassAccordionTrigger className="text-sm font-bold text-[var(--color-ink)]">
                {item.question}
              </GlassAccordionTrigger>
              <GlassAccordionContent className="text-xs leading-relaxed text-[var(--color-ink-2)]">
                {item.answer}
              </GlassAccordionContent>
            </GlassAccordionItem>
          ))}
        </GlassAccordion>
      </section>

      <SupportContactCard className="mt-7" />

      <GlassButton
        type="button"
        material="tinted"
        size="lg"
        icon={<HugeiconsIcon icon={CustomerSupportIcon} size={18} />}
        iconPosition="start"
        onClick={onOpenAdminSupport}
        className="mt-6 w-full bg-[var(--color-accent)] font-bold text-[var(--color-accent-ink)]"
      >
        Hubungi Administrator
      </GlassButton>
    </div>
  )
}
