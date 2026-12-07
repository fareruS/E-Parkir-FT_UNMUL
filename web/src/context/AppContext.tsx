import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { INITIAL_PARKING_AREAS } from '@/data/parkingData'
import { resolveProdiFaculty } from '@/lib/parking-core'
import { ApiHttpError, eparkirApi } from '@/services/api'
import type {
  MapMode,
  ParkingArea,
  SyncStatus,
  ThemeMode,
  UserSession,
  VehicleFilter,
} from '@/types/parking'

const SESSION_KEY = 'eparkir_session'
const THEME_KEY = 'eparkir_theme'
const THEME_LEVEL_KEY = 'eparkir_theme_level'
const MAP_MODE_KEY = 'eparkir_map_mode'
const DEFAULT_VEHICLE_KEY = 'eparkir_default_vehicle'
const CACHED_AREAS_KEY = 'eparkir_cached_areas'
const CACHED_UPDATED_KEY = 'eparkir_cached_updated'

interface AppContextValue {
  user: UserSession | null
  areas: ParkingArea[]
  lastUpdated: string
  syncStatus: SyncStatus
  themeMode: ThemeMode
  themeLevel: number
  mapMode: MapMode
  isDark: boolean
  justUnlocked: boolean
  selectedTrendAreaId: string
  setSelectedTrendAreaId: (id: string) => void
  selectedMapAreaId: string
  setSelectedMapAreaId: (id: string) => void
  defaultVehicle: VehicleFilter
  setDefaultVehicle: (vehicle: VehicleFilter) => void
  setThemeMode: (mode: ThemeMode) => void
  setThemeLevel: (level: number) => void
  setMapMode: (mode: MapMode) => void
  login: (nim: string, password: string) => Promise<void>
  prepareLogin: (nim: string, password: string) => Promise<UserSession>
  commitLogin: (session: UserSession) => void
  logout: () => Promise<void>
  refreshAreas: () => Promise<void>
}

const AppContext = createContext<AppContextValue | undefined>(undefined)

function safeRead<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = safeRead<UserSession>(SESSION_KEY)
    if (!saved) return null
    return {
      ...saved,
      faculty: resolveProdiFaculty(saved.nim, saved.faculty),
    }
  })

  const [areas, setAreas] = useState<ParkingArea[]>(() => {
    const saved = safeRead<ParkingArea[]>(CACHED_AREAS_KEY)
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PARKING_AREAS
  })

  const [lastUpdated, setLastUpdated] = useState<string>(() => {
    try {
      return localStorage.getItem(CACHED_UPDATED_KEY) ?? '10.24 WITA'
    } catch {
      return '10.24 WITA'
    }
  })

  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle')

  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    try {
      const v = localStorage.getItem(THEME_KEY)
      if (v === 'light' || v === 'dark' || v === 'system') return v
    } catch {}
    return 'light'
  })

  const [themeLevelState, setThemeLevelState] = useState<number>(() => {
    try {
      const savedLevel = Number(localStorage.getItem(THEME_LEVEL_KEY))
      if (Number.isFinite(savedLevel)) {
        return Math.max(0, Math.min(100, Math.round(savedLevel)))
      }
      const mode = localStorage.getItem(THEME_KEY)
      if (mode === 'dark') return 100
    } catch {}
    return 0
  })

  const [justUnlocked, setJustUnlocked] = useState(false)
  const unlockTimerRef = useRef<number>(0)

  useEffect(() => () => window.clearTimeout(unlockTimerRef.current), [])

  const [mapMode, setMapModeState] = useState<MapMode>(() => {
    try {
      const v = localStorage.getItem(MAP_MODE_KEY)
      if (v === '2d' || v === '3d') return v
    } catch {}
    return '2d'
  })

  const [defaultVehicle, setDefaultVehicleState] = useState<VehicleFilter>(() => {
    try {
      const v = localStorage.getItem(DEFAULT_VEHICLE_KEY)
      if (v === 'motor' || v === 'mobil' || v === 'all') return v
    } catch {}
    return 'all'
  })

  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches,
  )

  const [selectedTrendAreaId, setSelectedTrendAreaId] = useState('gedung-c-motor')
  const [selectedMapAreaId, setSelectedMapAreaId] = useState('gedung-c-motor')

  useEffect(() => {
    const mql = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mql) return
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const effectiveThemeLevel =
    themeMode === 'system' ? (systemDark ? 100 : 0) : themeLevelState
  const isDark = effectiveThemeLevel >= 50

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.dataset.theme = isDark ? 'dark' : 'light'
    root.style.setProperty('--dark-mix', `${effectiveThemeLevel}%`)
  }, [isDark, effectiveThemeLevel])

  const refreshAreas = useCallback(async () => {
    const startedAt = Date.now()
    setSyncStatus('loading')
    try {
      const res = await eparkirApi.fetchAreas()
      const elapsed = Date.now() - startedAt
      if (elapsed < 300) await new Promise((r) => setTimeout(r, 300 - elapsed))
      if (res.data.length > 0) {
        setAreas(res.data)
        setLastUpdated(res.lastUpdated)
        setSyncStatus('live')
        try {
          localStorage.setItem(CACHED_AREAS_KEY, JSON.stringify(res.data))
          localStorage.setItem(CACHED_UPDATED_KEY, res.lastUpdated)
        } catch {}
      }
    } catch {
      const elapsed = Date.now() - startedAt
      if (elapsed < 300) await new Promise((r) => setTimeout(r, 300 - elapsed))
      setSyncStatus('cached')
    }
  }, [])

  useEffect(() => {
    void refreshAreas()
  }, [refreshAreas])

  const setDefaultVehicle = useCallback((vehicle: VehicleFilter) => {
    setDefaultVehicleState(vehicle)
    try {
      localStorage.setItem(DEFAULT_VEHICLE_KEY, vehicle)
    } catch {}
  }, [])

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode)
    try {
      localStorage.setItem(THEME_KEY, mode)
    } catch {}
    if (mode === 'light' || mode === 'dark') {
      const nextLevel = mode === 'dark' ? 100 : 0
      setThemeLevelState(nextLevel)
      try {
        localStorage.setItem(THEME_LEVEL_KEY, String(nextLevel))
      } catch {}
    }
  }, [])

  const setThemeLevel = useCallback((rawLevel: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(rawLevel)))
    setThemeLevelState(clamped)
    const nextMode: ThemeMode = clamped >= 50 ? 'dark' : 'light'
    setThemeModeState(nextMode)
    try {
      localStorage.setItem(THEME_LEVEL_KEY, String(clamped))
      localStorage.setItem(THEME_KEY, nextMode)
    } catch {}
  }, [])

  const setMapMode = useCallback((mode: MapMode) => {
    setMapModeState(mode)
    try {
      localStorage.setItem(MAP_MODE_KEY, mode)
    } catch {}
  }, [])

  const prepareLogin = useCallback(async (nim: string, password: string) => {
    let session: UserSession
    try {
      session = await eparkirApi.loginAis(nim, password)
    } catch (err) {
      if (err instanceof ApiHttpError && err.status >= 400 && err.status < 500) {
        throw err
      }
      // Offline/static deployment fallback matching mobile AppContext behavior
      session = {
        nim,
        name:
          nim === '2509116041'
            ? 'Ahmad Fajar Novia'
            : `Mahasiswa ${nim.slice(-4)}`,
        faculty: resolveProdiFaculty(nim),
      }
    }
    return session
  }, [])

  const commitLogin = useCallback((session: UserSession) => {
    window.clearTimeout(unlockTimerRef.current)
    setJustUnlocked(true)
    setUser(session)
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    } catch {}
    unlockTimerRef.current = window.setTimeout(() => {
      setJustUnlocked(false)
    }, 580)
  }, [])

  const login = useCallback(
    async (nim: string, password: string) => {
      const session = await prepareLogin(nim, password)
      commitLogin(session)
    },
    [prepareLogin, commitLogin],
  )

  const logout = useCallback(async () => {
    try {
      await eparkirApi.logoutAis(user?.token)
    } catch {}
    setUser(null)
    try {
      localStorage.removeItem(SESSION_KEY)
    } catch {}
  }, [user?.token])

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      areas,
      lastUpdated,
      syncStatus,
      themeMode,
      themeLevel: effectiveThemeLevel,
      mapMode,
      isDark,
      justUnlocked,
      selectedTrendAreaId,
      setSelectedTrendAreaId,
      selectedMapAreaId,
      setSelectedMapAreaId,
      defaultVehicle,
      setDefaultVehicle,
      setThemeMode,
      setThemeLevel,
      setMapMode,
      login,
      prepareLogin,
      commitLogin,
      logout,
      refreshAreas,
    }),
    [
      user,
      areas,
      lastUpdated,
      syncStatus,
      themeMode,
      effectiveThemeLevel,
      mapMode,
      isDark,
      justUnlocked,
      selectedTrendAreaId,
      selectedMapAreaId,
      defaultVehicle,
      setDefaultVehicle,
      setThemeMode,
      setThemeLevel,
      setMapMode,
      login,
      prepareLogin,
      commitLogin,
      logout,
      refreshAreas,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
