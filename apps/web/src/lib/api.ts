const API_BASE = 'http://localhost:3001'

type ApiResponse<T> = {
  success: boolean
  data?: T
  error?: { code: string; message: string }
}

// ── Token management ─────────────────────────────────────────

const TOKEN_KEY = 'levelupeducation.auth.tokens'

export type AuthTokens = {
  accessToken: string
  refreshToken: string
}

export function getStoredTokens(): AuthTokens | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function storeTokens(tokens: AuthTokens) {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens))
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY)
}

// ── Core fetch wrapper ───────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  withAuth = true
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }

  if (withAuth) {
    const tokens = getStoredTokens()
    if (tokens?.accessToken) {
      headers['Authorization'] = `Bearer ${tokens.accessToken}`
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const json = (await res.json()) as ApiResponse<T>

  // Handle token refresh on 401
  if (res.status === 401 && withAuth) {
    const tokens = getStoredTokens()
    if (tokens?.refreshToken) {
      try {
        const refreshed = await refreshTokens(tokens.refreshToken)
        storeTokens(refreshed)
        // Retry the original request with new token
        headers['Authorization'] = `Bearer ${refreshed.accessToken}`
        const retryRes = await fetch(`${API_BASE}${path}`, { ...options, headers })
        const retryJson = (await retryRes.json()) as ApiResponse<T>
        if (!retryJson.success) {
          throw new ApiError(retryJson.error?.message || 'Request failed', retryJson.error?.code || 'UNKNOWN')
        }
        return retryJson.data as T
      } catch {
        clearTokens()
        window.dispatchEvent(new CustomEvent('auth:logout'))
        throw new ApiError('Session expired. Please log in again.', 'SESSION_EXPIRED')
      }
    }
  }

  if (!json.success) {
    throw new ApiError(
      json.error?.message || 'Request failed',
      json.error?.code || 'UNKNOWN'
    )
  }

  return json.data as T
}

export class ApiError extends Error {
  code: string
  constructor(message: string, code: string) {
    super(message)
    this.code = code
    this.name = 'ApiError'
  }
}

// ── Auth API ─────────────────────────────────────────────────

export type AuthUser = {
  id: string
  email: string
  name: string
  role: string
  createdAt?: string
}

type AuthResponse = {
  user: AuthUser
  accessToken: string
  refreshToken: string
}

async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  const res = await fetch(`${API_BASE}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
  const json = (await res.json()) as ApiResponse<AuthTokens>
  if (!json.success) throw new Error('Refresh failed')
  return json.data as AuthTokens
}

export const auth = {
  async register(email: string, password: string, name: string): Promise<AuthResponse> {
    return apiFetch<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }, false)
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    return apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false)
  },

  async logout(refreshToken: string): Promise<void> {
    await apiFetch('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }, false)
  },

  async getMe(): Promise<{ user: AuthUser & { progress: any[] } }> {
    return apiFetch('/api/auth/me')
  },
}

// ── Generate API ─────────────────────────────────────────────

export type GenerateParams = {
  topic: string
  module: string
  difficulty: string
  language?: string
  className?: string
  count?: number
  questionType?: string
}

export type GeneratedQ = {
  question: string
  answer: string
  steps: string[]
  difficulty: string
  tags?: string[]
  options?: string[]
}

type GenerateResponse = {
  questions: GeneratedQ[]
  meta: { topic: string; module: string; difficulty: string; count: number; generatedAt: string }
}

export const generate = {
  async questions(params: GenerateParams): Promise<GenerateResponse> {
    return apiFetch<GenerateResponse>('/api/generate', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  },
}

// ── Progress API ─────────────────────────────────────────────

export type ProgressRecord = {
  topicId: string
  questionsAttempted: number
  questionsCorrect: number
  lastAttemptAt: string | null
  topic?: {
    id: string
    name: string
    module?: { id: string; name: string; className: string; subject: string }
  }
}

type ProgressResponse = {
  progress: ProgressRecord[]
  summary: {
    totalTopics: number
    totalAttempted: number
    totalCorrect: number
    accuracy: number
  }
}

export const progress = {
  async getAll(): Promise<ProgressResponse> {
    return apiFetch<ProgressResponse>('/api/progress')
  },

  async getByTopic(topicId: string) {
    return apiFetch<{ progress: ProgressRecord }>(`/api/progress/${topicId}`)
  },

  async record(topicId: string, correct: boolean) {
    return apiFetch<{ progress: ProgressRecord }>('/api/progress', {
      method: 'POST',
      body: JSON.stringify({ topicId, correct }),
    })
  },
}

// ── Modules API ──────────────────────────────────────────────

export const modules = {
  async list(className: string, subject?: string, language?: string) {
    const params = new URLSearchParams({ className })
    if (subject) params.set('subject', subject)
    if (language) params.set('language', language)
    return apiFetch<{ modules: any[] }>(`/api/modules?${params}`, {}, false)
  },

  async getClasses() {
    return apiFetch<{ classes: string[] }>('/api/modules/classes', {}, false)
  },
}

// ── Leaderboard API ──────────────────────────────────────

export type LeaderboardEntry = {
  id: string
  name: string
  xp: number
  level: number
  solvedProblems: number
  totalAttempted: number
  subject: string
  streak: number
  rank: number
}

type LeaderboardResponse = {
  leaderboard: LeaderboardEntry[]
  totalParticipants: number
}

export const leaderboard = {
  async get(timeframe: 'all' | 'weekly' | 'monthly' = 'all'): Promise<LeaderboardResponse> {
    return apiFetch<LeaderboardResponse>(`/api/leaderboard?timeframe=${timeframe}`, {}, false)
  },
}

// ── Combined export ──────────────────────────────────────

const api = { auth, generate, progress, modules, leaderboard }
export default api
