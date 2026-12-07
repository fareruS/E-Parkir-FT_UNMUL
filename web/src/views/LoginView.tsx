import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  HelpCircleIcon,
  ParkingAreaSquareIcon,
  SquareLock02Icon,
  UserIdVerificationIcon,
  ViewIcon,
  ViewOffSlashIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { GlassActionButton } from '@/components/liquid-glass'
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
  const [unlocking, setUnlocking] = useState(false)

  const exitTimerRef = useRef<number>(0)
  const commitTimerRef = useRef<number>(0)

  useEffect(() => {
    return () => {
      window.clearTimeout(exitTimerRef.current)
      window.clearTimeout(commitTimerRef.current)
    }
  }, [])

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
    setSubmitting(true)
    const startedAt = Date.now()

    try {
      const session = await prepareLogin(cleanNim, password)
      // Hold pending state long enough to showcase the Liquid Glass droplet morph.
      const wait = Math.max(0, 950 - (Date.now() - startedAt))
      if (wait > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, wait))
      }
      // Pause briefly on "Berhasil" swell, then run iOS lock-screen zoom-out into Beranda.
      exitTimerRef.current = window.setTimeout(() => {
        setUnlocking(true)
      }, 520)
      commitTimerRef.current = window.setTimeout(() => {
        commitLogin(session)
      }, 760)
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

  return (
    <div
      className={`flex min-h-[100dvh] w-full flex-col bg-[var(--color-paper)] ${
        unlocking ? 'ios-lock-exit' : ''
      }`}
    >
      {/* Top Bar */}
      <header className="w-full border-b border-[var(--color-rule-soft)] bg-[var(--color-surface)]/85">
        <div className="mx-auto flex h-14 w-full max-w-[740px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
              <HugeiconsIcon
                icon={ParkingAreaSquareIcon}
                size={17}
                strokeWidth={2}
              />
            </span>
            <span className="text-[15px] font-extrabold tracking-[-0.02em] text-[var(--color-ink)]">
              E-Parkir
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenAdminSupport}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--color-ink-2)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
          >
            <HugeiconsIcon icon={HelpCircleIcon} size={16} strokeWidth={2} />
            <span>Bantuan</span>
          </button>
        </div>
      </header>

      {/* Centered Elevated Card */}
      <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-[420px] rounded-[28px] border border-[var(--color-rule)] bg-[var(--color-surface)] px-6 py-8 shadow-[var(--shadow-card)] sm:px-8 sm:py-9">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
            <HugeiconsIcon icon={ParkingAreaSquareIcon} size={24} strokeWidth={2} />
          </div>

          <h1 className="mt-5 text-center text-[1.45rem] font-extrabold tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.6rem]">
            Masuk ke E-Parkir
          </h1>
          <p className="mx-auto mt-1.5 max-w-[300px] text-center text-xs leading-relaxed text-[var(--color-ink-2)]">
            Masuk dengan akun AIS Unmul untuk pantau slot parkir Fakultas Teknik.
          </p>

          <form
            onSubmit={handleFormSubmit}
            noValidate
            className="mt-7 flex flex-col gap-4"
          >
            <div>
              <label
                htmlFor="login-nim"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                NIM Mahasiswa
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--color-ink-3)]">
                  <HugeiconsIcon icon={UserIdVerificationIcon} size={17} strokeWidth={1.9} />
                </span>
                <input
                  id="login-nim"
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  disabled={submitting}
                  placeholder="2509116041"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  className="tnum min-h-[46px] w-full rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-paper)] pr-3.5 pl-10 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)] disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                Kata Sandi AIS
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--color-ink-3)]">
                  <HugeiconsIcon icon={SquareLock02Icon} size={17} strokeWidth={1.9} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={submitting}
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-paper)] pr-11 pl-10 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)] disabled:opacity-60"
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

            <div className="mt-2 flex justify-center">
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
          </form>
        </div>
      </main>

      <footer className="w-full border-t border-[var(--color-rule-soft)] bg-[var(--color-surface)]/75">
        <div className="mx-auto flex w-full max-w-[740px] flex-wrap items-center justify-between gap-2 px-5 py-4 text-[11px] text-[var(--color-ink-2)] sm:px-8">
          <span>© 2026 E-Parkir · Fakultas Teknik UNMUL</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Jl. Sambaliung, Samarinda</span>
            <a
              href="mailto:parkir.ft@unmul.ac.id"
              className="font-medium text-[var(--color-ink)] transition-colors duration-200 ease-[var(--ease-out)] hover:text-[var(--color-accent)]"
            >
              parkir.ft@unmul.ac.id
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
