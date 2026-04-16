import { useCallback, useEffect, useMemo, useState } from 'react'
import { TOKEN_KEY, api } from '../api/client.js'
import { AuthContext } from './auth-context.js'

const USER_KEY = 'superadmin_user'

const readUserFromStorage = () => {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(readUserFromStorage)
  const [bootstrapping, setBootstrapping] = useState(true)

  const storeUser = useCallback((profile) => {
    if (!profile) {
      localStorage.removeItem(USER_KEY)
      setUser(null)
      return
    }

    localStorage.setItem(USER_KEY, JSON.stringify(profile))
    setUser(profile)
  }, [])

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    storeUser(null)
  }, [storeUser])

  const storeSession = useCallback(({ access_token: accessToken, user: profile }) => {
    localStorage.setItem(TOKEN_KEY, accessToken)
    setToken(accessToken)
    storeUser(profile)
  }, [storeUser])

  const login = useCallback(async (payload) => {
    const { data } = await api.post('/auth/login', payload)
    storeSession(data)
    return data
  }, [storeSession])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // Keep logout resilient when token is already invalid.
    } finally {
      clearSession()
    }
  }, [clearSession])

  const refreshUser = useCallback(async () => {
    if (!token) return null
    const { data } = await api.get('/auth/me')
    storeUser(data.user)
    return data.user
  }, [token, storeUser])

  useEffect(() => {
    const bootstrap = async () => {
      if (!token) {
        setBootstrapping(false)
        return
      }

      try {
        await refreshUser()
      } catch {
        clearSession()
      } finally {
        setBootstrapping(false)
      }
    }

    bootstrap()
  }, [token, clearSession, refreshUser])

  const value = useMemo(
    () => ({
      token,
      user,
      login,
      logout,
      clearSession,
      refreshUser,
      storeUser,
      bootstrapping,
    }),
    [token, user, login, logout, clearSession, refreshUser, storeUser, bootstrapping],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
