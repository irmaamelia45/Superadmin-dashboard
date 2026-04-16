import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  clearStoredTokens,
  fetchUsersFromBothBackends,
  hasCompleteSession,
  loginToBothBackends,
  logoutFromBothBackends,
  readStoredTokens,
  saveStoredTokens,
} from '../api/client.js'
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
  const [tokens, setTokens] = useState(readStoredTokens)
  const [user, setUser] = useState(readUserFromStorage)
  const [bootstrapping, setBootstrapping] = useState(true)
  const token = hasCompleteSession(tokens) ? tokens.marketing : null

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
    clearStoredTokens()
    setTokens({
      marketing: null,
      internal: null,
    })
    storeUser(null)
  }, [storeUser])

  const storeSession = useCallback(({ tokens: sessionTokens, user: profile }) => {
    saveStoredTokens(sessionTokens)
    setTokens(sessionTokens)
    storeUser(profile)
  }, [storeUser])

  const login = useCallback(async (payload) => {
    const session = await loginToBothBackends(payload)
    storeSession(session)
    return session
  }, [storeSession])

  const logout = useCallback(async () => {
    try {
      await logoutFromBothBackends()
    } catch {
      // Keep logout resilient when token is already invalid.
    } finally {
      clearSession()
    }
  }, [clearSession])

  const refreshUser = useCallback(async () => {
    if (!hasCompleteSession(tokens)) return null

    const profile = await fetchUsersFromBothBackends()
    storeUser(profile.user)
    return profile.user
  }, [tokens, storeUser])

  useEffect(() => {
    const bootstrap = async () => {
      if (!hasCompleteSession(tokens)) {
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
  }, [tokens, clearSession, refreshUser])

  const value = useMemo(
    () => ({
      token,
      tokens,
      user,
      login,
      logout,
      clearSession,
      refreshUser,
      storeUser,
      bootstrapping,
    }),
    [token, tokens, user, login, logout, clearSession, refreshUser, storeUser, bootstrapping],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
