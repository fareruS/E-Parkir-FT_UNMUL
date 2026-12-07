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

const HIDE_FOREVER_KEY = 'eparkir_desktop_notice_hide_forever'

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
  } catch {}
}

export function DesktopNoticeDialog() {
  const [open, setOpen] = useState(false)
  const [dontShowAgain, setDontShowAgain] = useState(false)
  const dismissedThisLoadRef = useRef(false)

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)')
    if (mql.matches && !isHiddenForever() && !dismissedThisLoadRef.current) {
      setOpen(true)
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches && !isHiddenForever() && !dismissedThisLoadRef.current) {
        setOpen(true)
      }
    }
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) {
      dismissedThisLoadRef.current = true
      if (dontShowAgain) hideForever()
    }
  }

  return (
    <GlassDialog open={open} onOpenChange={handleOpenChange}>
      <GlassDialogContent>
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
            className="bg-[var(--color-accent)]! text-[var(--color-accent-ink)]!"
          >
            Tetap Lanjutkan
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
