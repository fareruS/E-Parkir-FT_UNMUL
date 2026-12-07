import { useEffect, useState } from 'react'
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

const DISMISS_KEY = 'eparkir_desktop_notice_dismissed'

function isDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    return false
  }
}

function markDismissed(): void {
  try {
    sessionStorage.setItem(DISMISS_KEY, '1')
  } catch {}
}

export function DesktopNoticeDialog() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)')
    if (mql.matches && !isDismissed()) {
      setOpen(true)
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches && !isDismissed()) setOpen(true)
    }
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) markDismissed()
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
