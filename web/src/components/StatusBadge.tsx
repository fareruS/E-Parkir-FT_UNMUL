import { memo } from 'react'
import { getStatusTokenClasses } from '@/data/parkingData'
import type { AreaStatus } from '@/types/parking'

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
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${cls.dot}`} />
      <span>{status}</span>
    </span>
  )
})
