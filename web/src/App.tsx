import { Suspense, lazy, useCallback, useState } from 'react'
import { BottomNav, type NavTab } from '@/components/BottomNav'
import { DesktopNoticeDialog } from '@/components/DesktopNoticeDialog'
import { RouteSkeleton } from '@/components/Skeleton'
import { GlassToaster } from '@/components/liquid-glass/glass-toast'
import { useApp } from '@/context/AppContext'
import { BerandaView } from '@/views/BerandaView'
import { LoginView } from '@/views/LoginView'
import type { SettingsSubPage } from '@/views/PengaturanView'

const PetaView = lazy(() =>
  import('@/views/PetaView').then((m) => ({ default: m.PetaView })),
)
const TrenView = lazy(() =>
  import('@/views/TrenView').then((m) => ({ default: m.TrenView })),
)
const PengaturanView = lazy(() =>
  import('@/views/PengaturanView').then((m) => ({ default: m.PengaturanView })),
)
const AreaDetailView = lazy(() =>
  import('@/views/AreaDetailView').then((m) => ({ default: m.AreaDetailView })),
)
const PusatBantuanView = lazy(() =>
  import('@/views/PusatBantuanView').then((m) => ({ default: m.PusatBantuanView })),
)
const HubungiAdminView = lazy(() =>
  import('@/views/HubungiAdminView').then((m) => ({ default: m.HubungiAdminView })),
)
const TentangView = lazy(() =>
  import('@/views/TentangView').then((m) => ({ default: m.TentangView })),
)

const TAB_ORDER: readonly NavTab[] = ['beranda', 'peta', 'tren', 'akun']

export function App() {
  const { user, justUnlocked, setSelectedMapAreaId, setSelectedTrendAreaId } = useApp()

  const [activeTab, setActiveTab] = useState<NavTab>('beranda')
  const [slideDir, setSlideDir] = useState<'left' | 'right' | 'none'>('none')
  const [detailAreaId, setDetailAreaId] = useState<string | null>(null)
  const [settingsSubPage, setSettingsSubPage] = useState<SettingsSubPage | null>(
    null,
  )
  const [publicAdminOpen, setPublicAdminOpen] = useState(false)

  const handleTabChange = useCallback(
    (nextTab: NavTab) => {
      if (nextTab === activeTab) return
      const prevIdx = TAB_ORDER.indexOf(activeTab)
      const nextIdx = TAB_ORDER.indexOf(nextTab)
      setSlideDir(nextIdx > prevIdx ? 'right' : 'left')
      setActiveTab(nextTab)
      setDetailAreaId(null)
      setSettingsSubPage(null)
      window.scrollTo({ top: 0, behavior: 'instant' })
    },
    [activeTab],
  )

  const handleOpenMapForArea = useCallback(
    (areaId: string) => {
      setSelectedMapAreaId(areaId)
      handleTabChange('peta')
    },
    [setSelectedMapAreaId, handleTabChange],
  )

  const handleOpenTrendForArea = useCallback(
    (areaId: string) => {
      setSelectedTrendAreaId(areaId)
      handleTabChange('tren')
    },
    [setSelectedTrendAreaId, handleTabChange],
  )

  const handleOpenAreaDetail = useCallback((areaId: string) => {
    setDetailAreaId(areaId)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  if (!user) {
    return (
      <div className="min-h-[100dvh] bg-[var(--color-paper)]">
        <GlassToaster side="top" align="center" maxVisible={2} gather={false} />
        <DesktopNoticeDialog />
        {publicAdminOpen ? (
          <div className="mx-auto min-h-[100dvh] w-full max-w-[580px]">
            <Suspense fallback={<RouteSkeleton />}>
              <HubungiAdminView onBack={() => setPublicAdminOpen(false)} />
            </Suspense>
          </div>
        ) : (
          <LoginView onOpenAdminSupport={() => setPublicAdminOpen(true)} />
        )}
      </div>
    )
  }

  const showingOverlayRoute = Boolean(detailAreaId || settingsSubPage)

  return (
    <div
      className={`relative min-h-[100dvh] w-full bg-[var(--color-paper)] ${
        justUnlocked ? 'ios-unlock-enter' : ''
      }`}
    >
      <GlassToaster side="top" align="center" maxVisible={2} gather={false} />
      <DesktopNoticeDialog />

      <main className="mx-auto w-full max-w-[740px] overflow-x-clip">
        {detailAreaId ? (
          <Suspense fallback={<RouteSkeleton />}>
            <AreaDetailView
              areaId={detailAreaId}
              onBack={() => setDetailAreaId(null)}
              onOpenTrend={handleOpenTrendForArea}
            />
          </Suspense>
        ) : settingsSubPage === 'pusat-bantuan' ? (
          <Suspense fallback={<RouteSkeleton />}>
            <PusatBantuanView
              onBack={() => setSettingsSubPage(null)}
              onOpenAdminSupport={() => setSettingsSubPage('hubungi-admin')}
            />
          </Suspense>
        ) : settingsSubPage === 'hubungi-admin' ? (
          <Suspense fallback={<RouteSkeleton />}>
            <HubungiAdminView onBack={() => setSettingsSubPage(null)} />
          </Suspense>
        ) : settingsSubPage === 'tentang' ? (
          <Suspense fallback={<RouteSkeleton />}>
            <TentangView onBack={() => setSettingsSubPage(null)} />
          </Suspense>
        ) : (
          <div
            key={activeTab}
            className={
              slideDir === 'right'
                ? 'tab-slide-right'
                : slideDir === 'left'
                  ? 'tab-slide-left'
                  : undefined
            }
          >
            {activeTab === 'beranda' && (
              <BerandaView
                onSelectArea={handleOpenAreaDetail}
                onOpenMap={handleOpenMapForArea}
                onOpenTrend={handleOpenTrendForArea}
              />
            )}
            {activeTab !== 'beranda' && (
              <Suspense fallback={<RouteSkeleton />}>
                {activeTab === 'peta' && (
                  <PetaView
                    onSelectAreaDetail={handleOpenAreaDetail}
                    onOpenAreaTrend={handleOpenTrendForArea}
                  />
                )}
                {activeTab === 'tren' && <TrenView />}
                {activeTab === 'akun' && (
                  <PengaturanView onNavigateSubPage={setSettingsSubPage} />
                )}
              </Suspense>
            )}
          </div>
        )}
      </main>

      {!showingOverlayRoute && (
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      )}
    </div>
  )
}

export default App
