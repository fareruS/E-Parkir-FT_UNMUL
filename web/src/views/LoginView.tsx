import { useState, type FormEvent } from 'react'
import {
  CustomerSupportIcon,
  ParkingAreaSquareIcon,
  ViewIcon,
  ViewOffSlashIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { GlassCard } from '@/components/liquid-glass'
import { useApp } from '@/context/AppContext'
import { ApiHttpError } from '@/services/api'

export function LoginView({
  onOpenAdminSupport,
}: {
  onOpenAdminSupport: () => void
}) {
  const { login } = useApp()
  const [nim, setNim] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const cleanNim = nim.trim()
    if (cleanNim.length < 6) {
      setError('Masukkan NIM mahasiswa FT UNMUL yang valid (minimal 6 digit).')
      return
    }
    if (!password) {
      setError('Kata sandi AIS tidak boleh kosong.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await login(cleanNim, password)
    } catch (err) {
      if (err instanceof ApiHttpError) {
        setError(err.message)
      } else {
        setError('Gagal masuk. Periksa NIM dan kata sandi Anda.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoLogin = async () => {
    setError('')
    setNim('2509116041')
    setPassword('demo1234')
    setSubmitting(true)
    try {
      await login('2509116041', 'demo1234')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col justify-between px-5 py-8">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
            <HugeiconsIcon icon={ParkingAreaSquareIcon} size={22} strokeWidth={2} />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink-2)]">
              Fakultas Teknik UNMUL
            </p>
            <h1 className="text-xl font-extrabold tracking-[-0.03em] text-[var(--color-ink)]">
              E-Parkir FT Unmul
            </h1>
          </div>
        </div>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.07em] text-[var(--color-accent)]">
            Pantau Sebelum Berangkat
          </p>
          <h2 className="mt-2 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[var(--color-ink)]">
            Cek slot parkir kampus dalam satu layar.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-2)]">
            Masuk dengan akun AIS Universitas Mulawarman untuk melihat kapasitas
            Masjaya, Gedung C, dan Gedung D beserta jam paling lengang.
          </p>
        </div>

        <GlassCard
          blur={6}
          tint={0.86}
          className="mt-7 rounded-[24px] border border-[var(--color-rule)] p-5 shadow-[var(--shadow-card)]"
        >
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="login-nim"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                NIM Mahasiswa
              </label>
              <input
                id="login-nim"
                type="text"
                inputMode="numeric"
                autoComplete="username"
                placeholder="Contoh: 2509116041"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                className="tnum mt-1.5 min-h-[46px] w-full rounded-[14px] border border-[var(--color-rule)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                Kata Sandi AIS
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-[14px] border border-[var(--color-rule)] bg-[var(--color-surface)] pr-12 pl-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute top-1/2 right-1.5 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                >
                  <HugeiconsIcon
                    icon={showPassword ? ViewOffSlashIcon : ViewIcon}
                    size={18}
                  />
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-[12px] border border-[var(--color-full)]/30 bg-[var(--color-full-bg)] px-3 py-2 text-xs font-medium text-[var(--color-full)]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 min-h-[48px] w-full cursor-pointer rounded-full bg-[var(--color-accent)] px-5 text-sm font-bold text-[var(--color-accent-ink)] whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
            >
              {submitting ? 'Memeriksa sesi...' : 'Masuk dengan AIS'}
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={handleDemoLogin}
              className="min-h-[44px] w-full cursor-pointer rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-paper-2)] disabled:opacity-60"
            >
              Masuk Akun Demo (NIM 2509116041)
            </button>
          </form>
        </GlassCard>
      </div>

      <footer className="mt-8 border-t border-[var(--color-rule-soft)] pt-4 flex items-center justify-between gap-2">
        <span className="text-xs text-[var(--color-ink-2)]">
          Kendala akun AIS?
        </span>
        <button
          type="button"
          onClick={onOpenAdminSupport}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--color-accent)] whitespace-nowrap"
        >
          <HugeiconsIcon icon={CustomerSupportIcon} size={15} />
          <span>Hubungi Admin</span>
        </button>
      </footer>
    </div>
  )
}
