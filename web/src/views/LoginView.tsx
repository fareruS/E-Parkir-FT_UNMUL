import { useState, type FormEvent } from 'react'
import {
  CustomerSupportIcon,
  ParkingAreaSquareIcon,
  ViewIcon,
  ViewOffSlashIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  GlassActionButton,
  GlassButton,
  GlassCard,
} from '@/components/liquid-glass'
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
  const [demoBusy, setDemoBusy] = useState(false)

  const handleLoginAction = async () => {
    const cleanNim = nim.trim()
    if (cleanNim.length < 6) {
      const msg =
        'Masukkan NIM mahasiswa FT UNMUL yang valid (minimal 6 digit).'
      setError(msg)
      throw new Error(msg)
    }
    if (!password) {
      const msg = 'Kata sandi AIS tidak boleh kosong.'
      setError(msg)
      throw new Error(msg)
    }
    setError('')
    try {
      await login(cleanNim, password)
    } catch (err) {
      if (err instanceof ApiHttpError) {
        setError(err.message)
      } else {
        setError('Gagal masuk. Periksa NIM dan kata sandi Anda.')
      }
      throw err
    }
  }

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const actionBtn = e.currentTarget.querySelector(
      '[data-login-submit]',
    ) as HTMLButtonElement | null
    actionBtn?.click()
  }

  const handleDemoLogin = async () => {
    setError('')
    setNim('2509116041')
    setPassword('demo1234')
    setDemoBusy(true)
    try {
      await login('2509116041', 'demo1234')
    } finally {
      setDemoBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[460px] flex-col justify-between px-6 py-10 sm:py-16">
      <div>
        <div className="flex items-center gap-3.5">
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

        <div className="mt-10">
          <p className="text-xs font-semibold uppercase tracking-[0.07em] text-[var(--color-accent)]">
            Pantau Sebelum Berangkat
          </p>
          <h2 className="mt-2.5 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[var(--color-ink)] sm:text-[2.25rem]">
            Cek slot parkir kampus dalam satu layar.
          </h2>
          <p className="mt-3.5 text-sm leading-relaxed text-[var(--color-ink-2)]">
            Masuk dengan akun AIS Universitas Mulawarman untuk melihat kapasitas
            Masjaya, Gedung C, dan Gedung D beserta jam paling lengang.
          </p>
        </div>

        <GlassCard
          blur={6}
          tint={0.86}
          className="mt-9 rounded-[28px] border border-[var(--color-rule)] p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <form onSubmit={handleFormSubmit} noValidate className="flex flex-col gap-5">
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

            <div className="mt-2 flex justify-center">
              <GlassActionButton
                type="button"
                data-login-submit=""
                material="tinted"
                size="lg"
                pendingLabel="Memeriksa"
                successLabel="Berhasil"
                resetAfter={1200}
                onAction={handleLoginAction}
                className="bg-[var(--color-accent)] font-bold text-[var(--color-accent-ink)]"
              >
                Masuk dengan AIS
              </GlassActionButton>
            </div>

            <GlassButton
              type="button"
              material="clear"
              size="md"
              disabled={demoBusy}
              onClick={() => void handleDemoLogin()}
              className="w-full text-xs text-[var(--color-ink)]"
            >
              Masuk Akun Demo (NIM 2509116041)
            </GlassButton>
          </form>
        </GlassCard>
      </div>

      <footer className="mt-10 flex items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-5">
        <span className="text-xs text-[var(--color-ink-2)]">
          Kendala akun AIS?
        </span>
        <GlassButton
          type="button"
          material="clear"
          size="sm"
          icon={<HugeiconsIcon icon={CustomerSupportIcon} size={15} />}
          iconPosition="start"
          onClick={onOpenAdminSupport}
          className="text-xs font-semibold text-[var(--color-accent)]"
        >
          Hubungi Admin
        </GlassButton>
      </footer>
    </div>
  )
}
