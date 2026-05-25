export interface ApiError {
  status: number
  message: string
}

const BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3010'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  })

  if (!res.ok) {
    const error: ApiError = {
      status: res.status,
      message: `HTTP ${res.status}: ${res.statusText}`,
    }
    throw error
  }

  return res.json()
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
