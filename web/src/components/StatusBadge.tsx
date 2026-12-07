import { memo } from 'react'
import {
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { getStatusTokenClasses } from '@/data/parkingData'
import type { AreaStatus } from '@/types/parking'

const STATUS_ICON: Record<AreaStatus, typeof CheckmarkCircle02Icon> = {
  Tersedia: CheckmarkCircle02Icon,
  'Hampir Penuh': Clock01Icon,
  Penuh: CancelCircleIcon,
}

export const StatusBadge = memo(function StatusBadge({
  status,
}: {
  status: AreaStatus
}) {
  const cls = getStatusTokenClasses(status)
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none whitespace-nowrap ${cls.bg} ${cls.text}`}
    >
      <HugeiconsIcon icon={STATUS_ICON[status]} size={13} strokeWidth={2.2} />
      <span>{status}</span>
    </span>
  )
})
