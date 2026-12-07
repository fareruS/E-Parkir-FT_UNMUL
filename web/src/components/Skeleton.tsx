export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-full bg-[var(--color-paper-2)] ${className}`}
    />
  )
}

export function BerandaSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat data parkir">
      <section className="mt-5 rounded-[26px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <SkeletonBlock className="h-3.5 w-32" />
          <SkeletonBlock className="h-6 w-20" />
        </div>
        <SkeletonBlock className="mt-3.5 h-7 w-48 rounded-[10px]" />
        <SkeletonBlock className="mt-2 h-3.5 w-36" />
        <div className="mt-6 flex items-baseline justify-between gap-3">
          <SkeletonBlock className="h-12 w-28 rounded-[12px]" />
          <SkeletonBlock className="h-4 w-20" />
        </div>
        <SkeletonBlock className="mt-4 h-2 w-full" />
        <SkeletonBlock className="mt-3 h-3 w-32" />
        <div className="mt-5 flex items-center gap-2.5">
          <SkeletonBlock className="h-[42px] flex-1" />
          <SkeletonBlock className="h-[42px] flex-1" />
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <SkeletonBlock className="h-5 w-28 rounded-[8px]" />
          <SkeletonBlock className="h-3.5 w-14" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="h-11 w-11 shrink-0 rounded-[14px]" />
                  <div>
                    <SkeletonBlock className="h-4 w-28 rounded-[8px]" />
                    <SkeletonBlock className="mt-2 h-3 w-36" />
                  </div>
                </div>
                <SkeletonBlock className="h-6 w-20" />
              </div>
              <div className="mt-5">
                <div className="flex justify-between">
                  <SkeletonBlock className="h-3.5 w-28" />
                  <SkeletonBlock className="h-3.5 w-16" />
                </div>
                <SkeletonBlock className="mt-2 h-1.5 w-full" />
              </div>
              <div className="mt-5 flex items-center gap-2.5">
                <SkeletonBlock className="h-[42px] flex-1" />
                <SkeletonBlock className="h-[42px] flex-1" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export function TrenChartSkeleton() {
  const heights = [38, 62, 84, 72, 90, 68, 50, 34]
  return (
    <div aria-busy="true" aria-label="Memuat grafik jam sibuk">
      <section className="mt-7 grid grid-cols-2 gap-4">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5"
          >
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="mt-3 h-8 w-16 rounded-[10px]" />
            <SkeletonBlock className="mt-2 h-3 w-28" />
          </div>
        ))}
      </section>

      <section className="mt-6 rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <SkeletonBlock className="h-4 w-44 rounded-[8px]" />
          <SkeletonBlock className="h-3.5 w-28" />
        </div>
        <div className="mt-6 grid h-[210px] grid-cols-8 items-end gap-2.5 border-b border-[var(--color-rule-soft)] pb-2.5 sm:gap-4">
          {heights.map((h, i) => (
            <div key={i} className="flex h-full flex-col items-center justify-end gap-1.5">
              <SkeletonBlock className="h-3 w-7" />
              <div className="flex h-[150px] w-full items-end rounded-t-[10px] bg-[var(--color-paper-2)]/60 p-0.5">
                <div
                  className="w-full animate-pulse rounded-[6px] bg-[var(--color-paper-2)]"
                  style={{ height: `${h}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-8 gap-2.5 sm:gap-4">
          {heights.map((_, i) => (
            <div key={i} className="flex justify-center">
              <SkeletonBlock className="h-3 w-6" />
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 flex items-start gap-3.5 rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-paper-2)]/70 p-5">
        <SkeletonBlock className="h-8 w-8 shrink-0" />
        <div className="flex-1">
          <SkeletonBlock className="h-3.5 w-32" />
          <SkeletonBlock className="mt-2 h-3 w-5/6" />
        </div>
      </div>
    </div>
  )
}

export function AreaDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat denah slot" className="mt-6 space-y-6">
      <div className="rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-4 w-36 rounded-[8px]" />
          <SkeletonBlock className="h-3.5 w-20" />
        </div>
        <SkeletonBlock className="mt-4 h-44 w-full rounded-[16px]" />
      </div>
      <div className="rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <SkeletonBlock className="h-4 w-40 rounded-[8px]" />
        <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-8">
          {Array.from({ length: 16 }).map((_, idx) => (
            <SkeletonBlock key={idx} className="h-9 w-full rounded-[10px]" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function RouteSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat halaman" className="px-5 pt-8 pb-36 sm:px-8 sm:pt-12">
      <SkeletonBlock className="h-3 w-28" />
      <SkeletonBlock className="mt-2 h-8 w-44 rounded-[10px]" />
      <div className="mt-7 rounded-[24px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">
        <SkeletonBlock className="h-5 w-48 rounded-[8px]" />
        <SkeletonBlock className="mt-4 h-40 w-full rounded-[16px]" />
      </div>
    </div>
  )
}
