import * as React from 'react'
import {
  auth as authApi,
  type AuthUser,
  type AuthTokens,
  getStoredTokens,
  storeTokens,
  clearTokens,
} from '@/lib/api'

type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
  setTokens: (tokens: AuthTokens) => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  // Restore session from stored tokens on mount
  React.useEffect(() => {
    const tokens = getStoredTokens()
    if (tokens?.accessToken) {
      authApi
        .getMe()
        .then((data) => {
          setUser(data.user)
        })
        .catch(() => {
          clearTokens()
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  // Listen for forced logout events (e.g., from API client on token refresh failure)
  React.useEffect(() => {
    const onForceLogout = () => {
      setUser(null)
      clearTokens()
    }
    window.addEventListener('auth:logout', onForceLogout)
    return () => window.removeEventListener('auth:logout', onForceLogout)
  }, [])

  const login = React.useCallback(async (email: string, password: string) => {
    const data = await authApi.login(email, password)
    storeTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
    setUser(data.user)
  }, [])

  const register = React.useCallback(async (email: string, password: string, name: string) => {
    const data = await authApi.register(email, password, name)
    storeTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
    setUser(data.user)
  }, [])

  const logout = React.useCallback(() => {
    const tokens = getStoredTokens()
    if (tokens?.refreshToken) {
      authApi.logout(tokens.refreshToken).catch(() => {})
    }
    clearTokens()
    setUser(null)
  }, [])

  const setTokensAndFetchUser = React.useCallback(async (tokens: AuthTokens) => {
    storeTokens(tokens)
    try {
      const data = await authApi.getMe()
      setUser(data.user)
    } catch (error) {
      clearTokens()
      throw error
    }
  }, [])

  const value: AuthContextValue = React.useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
      setTokens: setTokensAndFetchUser,
    }),
    [user, isLoading, login, register, logout, setTokensAndFetchUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
