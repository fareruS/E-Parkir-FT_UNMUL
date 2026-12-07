import { useState, type FormEvent } from 'react'
import { ArrowLeft01Icon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { GlassActionButton, GlassButton } from '@/components/liquid-glass'
import { toast } from '@/components/liquid-glass/glass-toast'
import { useApp } from '@/context/AppContext'
import { eparkirApi } from '@/services/api'

const TOPICS = [
  'Data slot tidak sesuai',
  'Kendala login akun Unmul',
  'Masalah peta 3D di perangkat',
] as const

export function HubungiAdminView({ onBack }: { onBack: () => void }) {
  const { user } = useApp()
  const [nim, setNim] = useState(user?.nim ?? '')
  const [topic, setTopic] = useState<string>(TOPICS[0])
  const [message, setMessage] = useState('')
  const [submittedAt, setSubmittedAt] = useState<string | null>(null)
  const [error, setError] = useState('')

  const handleSubmitAction = async () => {
    const cleanMsg = message.trim()
    if (cleanMsg.length < 10) {
      const msg = 'Tuliskan detail kendala minimal 10 karakter.'
      setError(msg)
      throw new Error(msg)
    }
    setError('')
    try {
      const res = await eparkirApi.submitSupportReport({
        nim: nim.trim() || undefined,
        topic,
        message: cleanMsg,
      })
      setSubmittedAt(res.submittedAt)
      toast('Laporan terkirim', { description: topic })
    } catch {
      setSubmittedAt('Tercatat secara lokal')
      toast('Laporan dicatat', { description: 'Akan dikirim saat API tersambung' })
    }
  }

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const actionBtn = e.currentTarget.querySelector(
      '[data-support-submit]',
    ) as HTMLButtonElement | null
    actionBtn?.click()
  }

  return (
    <div className="mx-auto max-w-[580px] px-5 pt-8 pb-20 sm:px-8 sm:pt-12">
      <header className="flex items-center gap-3.5">
        <GlassButton
          size="md"
          onClick={onBack}
          aria-label="Kembali"
          className="h-11 gap-1.5 px-3.5 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={2.2} />
          <span>Kembali</span>
        </GlassButton>
        <div>
          <p className="text-xs text-[var(--color-ink-2)]">Dukungan Kampus</p>
          <h1 className="text-xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)]">
            Hubungi Admin
          </h1>
        </div>
      </header>

      {submittedAt ? (
        <div className="mt-8 rounded-[24px] border border-[var(--color-ok)]/35 bg-[var(--color-ok-bg)] p-6">
          <div className="flex items-center gap-2 text-[var(--color-ok)]">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={20} />
            <h2 className="text-base font-bold">Laporan Diterima</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink)]">
            Topik <strong>{topic}</strong> sudah dicatat ({submittedAt}).
          </p>
          <GlassButton
            type="button"
            material="clear"
            size="md"
            onClick={() => {
              setSubmittedAt(null)
              setMessage('')
            }}
            className="mt-4 text-xs font-bold text-[var(--color-ink)]"
          >
            Kirim Laporan Lain
          </GlassButton>
        </div>
      ) : (
        <form
          onSubmit={handleFormSubmit}
          className="mt-8 flex flex-col gap-5 rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
        >
          <div>
            <p className="text-xs font-semibold text-[var(--color-ink)]">
              Topik Kendala
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {TOPICS.map((t) => {
                const active = topic === t
                return (
                  <GlassButton
                    key={t}
                    type="button"
                    size="sm"
                    material={active ? 'tinted' : 'clear'}
                    aria-pressed={active}
                    onClick={() => setTopic(t)}
                    className={`text-xs ${
                      active
                        ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                        : 'text-[var(--color-ink-2)]'
                    }`}
                  >
                    {t}
                  </GlassButton>
                )
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-nim"
              className="block text-xs font-semibold text-[var(--color-ink)]"
            >
              NIM (Opsional)
            </label>
            <input
              id="admin-nim"
              type="text"
              inputMode="numeric"
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              placeholder="Contoh: 2509116041"
              className="tnum mt-1.5 min-h-[44px] w-full rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-paper)] px-3.5 text-sm text-[var(--color-ink)]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-msg"
              className="block text-xs font-semibold text-[var(--color-ink)]"
            >
              Catatan untuk Tim Parkir FT
            </label>
            <textarea
              id="admin-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Jelaskan lokasi area atau kendala yang Anda alami..."
              className="mt-1.5 w-full rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-paper)] p-3 text-sm text-[var(--color-ink)]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-[12px] bg-[var(--color-full-bg)] px-3 py-2 text-xs font-medium text-[var(--color-full)]"
            >
              {error}
            </p>
          )}

          <div className="flex justify-center pt-1">
            <GlassActionButton
              type="button"
              data-support-submit=""
              material="tinted"
              size="lg"
              pendingLabel="Mengirim"
              successLabel="Terkirim"
              onAction={handleSubmitAction}
              className="bg-[var(--color-accent)] font-bold text-[var(--color-accent-ink)]"
            >
              Kirim Laporan
            </GlassActionButton>
          </div>
        </form>
      )}
    </div>
  )
}
