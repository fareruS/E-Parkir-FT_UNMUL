import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  HelpCircleIcon,
  Moon02Icon,
  SquareLock02Icon,
  Sun03Icon,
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
  const { isDark, setThemeMode, prepareLogin, commitLogin } = useApp()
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
      {/* Orange Wave Hero matching original mobile app */}
      <header className="relative overflow-hidden bg-[var(--color-hero-orange)] pt-10 pb-20 text-[var(--color-accent-ink)] sm:pt-12 sm:pb-24">
        {/* Top-right Theme Switch Button */}
        <button
          type="button"
          onClick={() => setThemeMode(isDark ? 'light' : 'dark')}
          aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
          className="absolute top-4 right-4 z-20 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--color-accent-ink)]/35 bg-[var(--color-accent-ink)]/18 text-[var(--color-accent-ink)] transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-accent-ink)]/28 sm:top-6 sm:right-6"
        >
          <HugeiconsIcon
            icon={isDark ? Sun03Icon : Moon02Icon}
            size={19}
            strokeWidth={2}
          />
        </button>

        {/* Subtle geometric parking bay motif (solid strokes only, no gradients) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 180"
          preserveAspectRatio="xMidYMin slice"
          className="pointer-events-none absolute inset-x-0 top-0 h-36 w-full opacity-20"
        >
          <g transform="translate(20, 8) rotate(-5 200 60)">
            {[0, 34, 68, 102, 136, 170, 204, 238, 272, 306, 340].map((x) => (
              <rect
                key={x}
                x={x}
                y={6}
                width="26"
                height="44"
                rx="4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            ))}
            {[0, 22, 44, 66, 88, 110, 132, 154, 176, 198, 220, 242, 264, 286, 308, 330].map(
              (x, idx) => (
                <rect
                  key={`m-${x}`}
                  x={x}
                  y={70}
                  width="14"
                  height="28"
                  rx="3"
                  fill={idx % 3 === 0 ? 'currentColor' : 'none'}
                  fillOpacity={idx % 3 === 0 ? 0.25 : 0}
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              ),
            )}
          </g>
        </svg>

        {/* Centered P Emblem + Title */}
        <div className="relative z-10 mx-auto flex max-w-[420px] flex-col items-center px-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[var(--color-surface)] text-[26px] font-black tracking-[-0.03em] text-[var(--color-accent)] shadow-[var(--shadow-dock)]">
            P
          </div>
          <p className="mt-4 text-[11px] font-bold tracking-[0.14em] text-[var(--color-accent-ink)] uppercase">
            E-PARKIR · FT UNMUL
          </p>
          <h1 className="mt-1 text-[1.85rem] font-extrabold leading-tight tracking-[-0.03em] text-[var(--color-accent-ink)]">
            Masuk
          </h1>
          <p className="mt-1 text-xs font-medium text-[var(--color-accent-ink)]">
            Pakai NIM dan kata sandi AIS Unmul
          </p>
        </div>

        {/* Layered Bottom Wave Curve */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-14 w-full sm:h-16"
        >
          <path
            d="M0,36 C320,96 680,-4 1080,48 C1260,72 1370,60 1440,42 L1440,120 L0,120 Z"
            fill="var(--color-hero-orange-deep)"
            fillOpacity="0.45"
          />
          <path
            d="M0,58 C360,8 780,104 1140,44 C1290,20 1385,34 1440,48 L1440,120 L0,120 Z"
            fill="var(--color-paper)"
          />
        </svg>
      </header>

      {/* Overlapping Elevated Login Card */}
      <main className="relative z-10 mx-auto -mt-12 flex w-full max-w-[420px] flex-1 flex-col items-center px-5 pb-8 sm:-mt-14">
        <div className="w-full rounded-[28px] border border-[var(--color-rule)] bg-[var(--color-surface)] px-6 py-7 shadow-[var(--shadow-dock)] sm:px-7 sm:py-8">
          <form
            onSubmit={handleFormSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            <div>
              <label
                htmlFor="login-nim"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                NIM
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
                  className="tnum min-h-[46px] w-full rounded-[14px] border border-[var(--color-rule)] bg-[var(--color-paper)] pr-3.5 pl-10 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)] disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[var(--color-ink)]"
                >
                  Kata sandi
                </label>
                <button
                  type="button"
                  onClick={onOpenAdminSupport}
                  className="inline-flex min-h-[44px] cursor-pointer items-center text-[11px] font-semibold text-[var(--color-accent)] transition-opacity duration-200 ease-[var(--ease-out)] hover:opacity-80"
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--color-ink-3)]">
                  <HugeiconsIcon icon={SquareLock02Icon} size={17} strokeWidth={1.9} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={submitting}
                  placeholder="Kata sandi AIS Unmul"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-[14px] border border-[var(--color-rule)] bg-[var(--color-paper)] pr-11 pl-10 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)] disabled:opacity-60"
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute top-1/2 right-0.5 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--color-ink-2)] hover:text-[var(--color-ink)] disabled:opacity-50"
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
                className="w-full bg-[var(--color-hero-orange)] font-bold text-[var(--color-accent-ink)]"
              >
                Masuk
              </GlassActionButton>
            </div>
          </form>
        </div>

        <button
          type="button"
          onClick={onOpenAdminSupport}
          className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--color-ink-2)] transition-colors duration-200 ease-[var(--ease-out)] hover:text-[var(--color-ink)]"
        >
          <HugeiconsIcon icon={HelpCircleIcon} size={15} strokeWidth={2} />
          <span>
            Butuh bantuan?{' '}
            <strong className="font-bold text-[var(--color-accent)]">
              Hubungi admin
            </strong>
          </span>
        </button>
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
