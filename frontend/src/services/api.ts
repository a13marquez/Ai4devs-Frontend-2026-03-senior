export interface ApiError {
  status: number
  message: string
}

export const BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3010'

const DEFAULT_TIMEOUT_MS = 10000

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS)

  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      signal: options.signal || controller.signal,
      headers,
    })

    if (!res.ok) {
      const error: ApiError = {
        status: res.status,
        message: `HTTP ${res.status}: ${res.statusText}`,
      }
      throw error
    }

    const contentType = res.headers?.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      return undefined as unknown as T
    }

    return res.json()
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function get<T>(path: string): Promise<T> {
  return request<T>(path)
}

export async function post<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function put<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export const api = { get, post, put }
