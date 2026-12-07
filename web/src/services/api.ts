import type { AreaTrendProfile, ParkingArea, UserSession } from '@/types/parking'

const DEFAULT_REMOTE_API_URL = 'https://vm-22-22-ubuntu.tail15a464.ts.net/api'

function resolveApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_URL?.trim()
  if (configured) return configured.replace(/\/+$/, '')

  if (typeof window !== 'undefined') {
    const { hostname } = window.location
    if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return '/api'
    }
  }
  return DEFAULT_REMOTE_API_URL
}

const API_BASE_URL = resolveApiBaseUrl()

export class ApiHttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 8000)

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
      signal: controller.signal,
      ...options,
    })

    if (!response.ok) {
      const body = await response.json().catch(() => ({}))
      throw new ApiHttpError(
        response.status,
        body?.message ?? body?.detail ?? `Request failed (${response.status})`,
      )
    }

    return (await response.json()) as T
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export const eparkirApi = {
  async loginAis(nim: string, password: string): Promise<UserSession> {
    const res = await request<{ user: UserSession; token: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ nim, password }),
      },
    )
    return { ...res.user, token: res.token }
  },

  async logoutAis(token?: string): Promise<void> {
    await request('/auth/logout', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
  },

  async fetchAreas(): Promise<{
    data: ParkingArea[]
    lastUpdated: string
  }> {
    const res = await request<{
      data: ParkingArea[]
      summary: { last_updated: string }
    }>('/parking/areas')
    return {
      data: res.data.map((area) => ({
        ...area,
        slots: area.slots ?? [],
      })),
      lastUpdated: res.summary.last_updated,
    }
  },

  async fetchAreaDetail(slug: string): Promise<ParkingArea> {
    const res = await request<{ data: ParkingArea }>(`/parking/areas/${slug}`)
    return {
      ...res.data,
      slots: res.data.slots ?? [],
    }
  },

  async fetchTrends(slug: string): Promise<AreaTrendProfile> {
    const res = await request<{
      area_id: string
      quietest_hint: string
      days: AreaTrendProfile['days']
    }>(`/parking/areas/${slug}/trends`)
    return {
      areaId: res.area_id,
      quietestHint: res.quietest_hint,
      days: res.days,
    }
  },

  async submitSupportReport(payload: {
    nim?: string
    topic: string
    message: string
  }): Promise<{ submittedAt: string }> {
    const res = await request<{ data: { submitted_at: string } }>(
      '/support/reports',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    return { submittedAt: res.data.submitted_at }
  },
}
