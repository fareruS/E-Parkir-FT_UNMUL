import { useEffect, useRef, useState, type FormEvent } from 'react'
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
} from '@/components/liquid-glass'
import { useApp } from '@/context/AppContext'
import { ApiHttpError } from '@/services/api'

export function LoginView({
  onOpenAdminSupport,
}: {
  onOpenAdminSupport: () => void
}) {
  const { prepareLogin, commitLogin } = useApp()
  const [nim, setNim] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const formRef = useRef<HTMLFormElement>(null)
  const credsOverrideRef = useRef<{ nim: string; password: string } | null>(null)
  const commitTimerRef = useRef<number>(0)

  useEffect(() => () => window.clearTimeout(commitTimerRef.current), [])

  const handleLoginAction = async () => {
    const override = credsOverrideRef.current
    credsOverrideRef.current = null

    const cleanNim = (override?.nim ?? nim).trim()
    const cleanPassword = override?.password ?? password

    if (cleanNim.length < 6) {
      const msg =
        'Masukkan NIM mahasiswa FT UNMUL yang valid (minimal 6 digit).'
      setError(msg)
      throw new Error(msg)
    }
    if (!cleanPassword) {
      const msg = 'Kata sandi AIS tidak boleh kosong.'
      setError(msg)
      throw new Error(msg)
    }

    setError('')
    setSubmitting(true)
    const startedAt = Date.now()

    try {
      const session = await prepareLogin(cleanNim, cleanPassword)
      // Hold pending state long enough to showcase the Liquid Glass droplet morph.
      const wait = Math.max(0, 950 - (Date.now() - startedAt))
      if (wait > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, wait))
      }
      // Pause briefly on "Berhasil" swell before transitioning into Beranda.
      commitTimerRef.current = window.setTimeout(() => {
        commitLogin(session)
      }, 750)
    } catch (err) {
      setSubmitting(false)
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

  const handleDemoLogin = () => {
    if (submitting) return
    setError('')
    setNim('2509116041')
    setPassword('demo1234')
    credsOverrideRef.current = { nim: '2509116041', password: 'demo1234' }
    const actionBtn = formRef.current?.querySelector(
      '[data-login-submit]',
    ) as HTMLButtonElement | null
    actionBtn?.click()
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[440px] flex-col justify-center px-5 py-8 sm:px-6 sm:py-12">
      <div>
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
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

        <div className="mt-7">
          <p className="text-xs font-semibold uppercase tracking-[0.07em] text-[var(--color-accent)]">
            Pantau Sebelum Berangkat
          </p>
          <h2 className="mt-2 text-[1.75rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--color-ink)] sm:text-[2rem]">
            Cek slot parkir kampus dalam satu layar.
          </h2>
          <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--color-ink-2)]">
            Masuk dengan akun AIS Universitas Mulawarman untuk melihat kapasitas
            Masjaya, Gedung C, dan Gedung D beserta jam paling lengang.
          </p>
        </div>

        <div className="mt-6 rounded-[26px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
          <form
            ref={formRef}
            onSubmit={handleFormSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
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
                disabled={submitting}
                placeholder="Contoh: 2509116041"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                className="tnum mt-1.5 min-h-[46px] w-full rounded-[14px] border border-[var(--color-rule)] bg-[var(--color-paper)] px-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)] disabled:opacity-60"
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
                  disabled={submitting}
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-[14px] border border-[var(--color-rule)] bg-[var(--color-paper)] pr-12 pl-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)] disabled:opacity-60"
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute top-1/2 right-1.5 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--color-ink-2)] hover:text-[var(--color-ink)] disabled:opacity-50"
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

            <div className="mt-1 flex justify-center">
              <GlassActionButton
                type="button"
                data-login-submit=""
                material="tinted"
                size="lg"
                pendingLabel="Memeriksa"
                successLabel="Berhasil"
                resetAfter={0}
                onAction={handleLoginAction}
                className="bg-[var(--color-accent)] font-bold text-[var(--color-accent-ink)]"
              >
                Masuk dengan AIS
              </GlassActionButton>
            </div>

            <div className="flex items-center gap-3 pt-0.5">
              <span className="h-px flex-1 bg-[var(--color-rule-soft)]" />
              <span className="text-[11px] font-medium text-[var(--color-ink-3)]">
                atau
              </span>
              <span className="h-px flex-1 bg-[var(--color-rule-soft)]" />
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleDemoLogin}
              className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] px-4 text-xs font-semibold text-[var(--color-ink-2)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Masuk Akun Demo · 2509116041
            </button>
          </form>
        </div>
      </div>

      <footer className="mt-7 flex items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-4">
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
