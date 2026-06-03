import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { getStoredSession, setStoredSession, type AuthSession } from '../lib/auth-storage'
import type { ApiResponse } from '../types/models'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5183/api/v1'

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
})

let refreshPromise: Promise<AuthSession> | null = null

async function refreshToken(): Promise<AuthSession> {
  const session = getStoredSession()
  if (!session?.refreshToken) {
    throw new Error('No refresh token available')
  }

  const response = await axios.post<ApiResponse<AuthSession>>(
    `${API_BASE_URL}/auth/refresh-token`,
    { refreshToken: session.refreshToken },
  )

  const refreshed = response.data.data
  setStoredSession(refreshed)
  return refreshed
}

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const session = getStoredSession()
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined

    if (!original || error.response?.status !== 401 || original._retry || original.url?.includes('/auth/')) {
      return Promise.reject(error)
    }

    try {
      original._retry = true
      if (!refreshPromise) {
        refreshPromise = refreshToken()
      }

      const refreshed = await refreshPromise
      refreshPromise = null
      original.headers.Authorization = `Bearer ${refreshed.accessToken}`
      return http(original)
    } catch (refreshError) {
      refreshPromise = null
      setStoredSession(null)
      return Promise.reject(refreshError)
    }
  },
)

type ApiErrorPayload = {
  message?: string
  errors?: Record<string, unknown> | string[]
  traceId?: string
}

export class ApiClientError extends Error {
  status?: number
  traceId?: string
  fieldErrors: Record<string, string>

  constructor(message: string, options?: { status?: number; traceId?: string; fieldErrors?: Record<string, string> }) {
    super(message)
    this.name = 'ApiClientError'
    this.status = options?.status
    this.traceId = options?.traceId
    this.fieldErrors = options?.fieldErrors ?? {}
  }
}

export function toApiClientError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error
  }

  if (!axios.isAxiosError(error)) {
    const message = error instanceof Error ? error.message : 'Something went wrong'
    return new ApiClientError(message)
  }

  const payload = (error.response?.data ?? {}) as ApiErrorPayload
  const fieldErrors: Record<string, string> = {}

  if (Array.isArray(payload.errors)) {
    if (payload.errors.length > 0) {
      fieldErrors.general = String(payload.errors[0])
    }
  } else if (payload.errors && typeof payload.errors === 'object') {
    for (const [key, value] of Object.entries(payload.errors)) {
      if (Array.isArray(value)) {
        if (value.length > 0) {
          fieldErrors[key] = String(value[0])
        }
        continue
      }

      if (typeof value === 'string' && value.trim().length > 0) {
        fieldErrors[key] = value
      }
    }
  }

  const message = payload.message || fieldErrors.general || error.message || 'Request failed'

  return new ApiClientError(message, {
    status: error.response?.status,
    traceId: payload.traceId,
    fieldErrors,
  })
}

export async function unwrap<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  try {
    const response = await promise
    return response.data.data
  } catch (error) {
    throw toApiClientError(error)
  }
}

