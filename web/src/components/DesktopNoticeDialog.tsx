import { useEffect, useRef, useState } from 'react'
import { SmartPhone01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogIcon,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import { canGather, gatherPage } from '@/components/liquid-glass/glass-gather'
import type { GlassOptics } from '@/components/liquid-glass/glass-layer'

const HIDE_FOREVER_KEY = 'eparkir_desktop_notice_hide_forever'

const NOTICE_OPTICS: GlassOptics = {
  inner: 0.2,
  rim: 1.4,
  fresnel: 1.3,
  saturation: 1.65,
  borderColor: 'oklch(99% 0.002 255)',
  borderAlpha: 0.72,
  borderWidth: 1,
  outlineColor: 'oklch(15% 0.012 260)',
  outlineAlpha: 0.08,
  outlineWidth: 0.75,
  dark: {
    tintColor: 'oklch(15% 0.012 260)',
    borderColor: 'oklch(99% 0.002 255)',
    borderAlpha: 0.42,
    outlineColor: 'oklch(99% 0.002 255)',
    outlineAlpha: 0.08,
  },
}

function isHiddenForever(): boolean {
  try {
    return localStorage.getItem(HIDE_FOREVER_KEY) === '1'
  } catch {
    return false
  }
}

function hideForever(): void {
  try {
    localStorage.setItem(HIDE_FOREVER_KEY, '1')
  } catch { }
}

export function DesktopNoticeDialog() {
  const [open, setOpen] = useState(false)
  const [dontShowAgain, setDontShowAgain] = useState(false)
  const dismissedThisLoadRef = useRef(false)

  useEffect(() => {
    let mountTimer = 0
    let openTimer = 0
    let stopGather: (() => void) | null = null

    const triggerArrival = () => {
      if (isHiddenForever() || dismissedThisLoadRef.current) return
      window.clearTimeout(mountTimer)
      window.clearTimeout(openTimer)
      mountTimer = window.setTimeout(() => {
        if (isHiddenForever() || dismissedThisLoadRef.current) return
        if (canGather()) {
          stopGather = gatherPage({
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
          })
          openTimer = window.setTimeout(() => {
            if (!isHiddenForever() && !dismissedThisLoadRef.current) {
              setOpen(true)
            }
          }, 240)
        } else {
          setOpen(true)
        }
      }, 180)
    }

    const mql = window.matchMedia('(min-width: 768px)')
    if (mql.matches) triggerArrival()

    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) triggerArrival()
    }
    mql.addEventListener('change', onChange)
    return () => {
      mql.removeEventListener('change', onChange)
      window.clearTimeout(mountTimer)
      window.clearTimeout(openTimer)
      stopGather?.()
    }
  }, [])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) {
      dismissedThisLoadRef.current = true
      if (dontShowAgain) hideForever()
    }
  }

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        handleOpenChange(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, dontShowAgain])

  return (
    <GlassDialog open={open} onOpenChange={handleOpenChange}>
      <GlassDialogContent
        tint={0.44}
        blur={14}
        dim={0.22}
        optics={NOTICE_OPTICS}
        className="data-[starting-style]:scale-[0.84]! data-[starting-style]:blur-[8px]! data-[starting-style]:translate-y-4! data-[ending-style]:scale-[0.9]! data-[ending-style]:blur-[6px]! [transition:opacity_.28s_ease-out,filter_.42s_cubic-bezier(0.16,1,0.3,1),transform_.55s_cubic-bezier(0.22,1,0.36,1),scale_.65s_linear(0,0.094,0.303,0.54,0.752,0.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,0.993,0.991,0.991,0.993,0.995,1)]! motion-reduce:blur-none! motion-reduce:translate-y-0! motion-reduce:scale-100!"
      >
        <GlassDialogIcon className="bg-[var(--color-accent-soft)]! text-[var(--color-accent)]">
          <HugeiconsIcon icon={SmartPhone01Icon} size={24} strokeWidth={1.9} />
        </GlassDialogIcon>
        <GlassDialogTitle className="text-[var(--color-ink)]">
          Lebih Nyaman di Mobile
        </GlassDialogTitle>
        <GlassDialogDescription className="text-[var(--color-ink-2)] opacity-100!">
          Halo! Web ini berjalan lebih bagus di mobile ya. Silakan gunakan
          perangkat mobile kamu untuk pengalaman terbaik.
        </GlassDialogDescription>
        <label className="mt-1 inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[var(--color-ink-2)] select-none">
          <input
            type="checkbox"
            checked={dontShowAgain}
            onChange={(e) => setDontShowAgain(e.target.checked)}
            className="h-4 w-4 cursor-pointer rounded accent-[var(--color-accent)]"
          />
          <span>Jangan tampilkan lagi</span>
        </label>
        <GlassDialogFooter>
          <GlassDialogClose
            variant="solid"
            className="bg-[var(--color-hero-orange)]! text-[var(--color-accent-ink)]!"
          >
            Tetap Lanjutkan
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
