import { useCallback, useEffect, useState } from 'react'
import {
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from './services/api.js'
import { AuthContext } from './authContext.js'

export function AuthProvider({ children }) {
  const [session, setSession] = useState({
    status: 'loading',
    user: null,
    error: '',
  })

  const refresh = useCallback(async () => {
    try {
      const { user } = await getCurrentUser()
      setSession({ status: 'authenticated', user, error: '' })
    } catch (error) {
      if (error.status === 401) {
        setSession({ status: 'unauthenticated', user: null, error: '' })
      } else {
        setSession({
          status: 'error',
          user: null,
          error: error.message,
        })
      }
    }
  }, [])

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then(({ user }) => {
        if (active) setSession({ status: 'authenticated', user, error: '' })
      })
      .catch((error) => {
        if (!active) return
        if (error.status === 401) {
          setSession({ status: 'unauthenticated', user: null, error: '' })
        } else {
          setSession({ status: 'error', user: null, error: error.message })
        }
      })

    return () => {
      active = false
    }
  }, [])

  async function login(credentials) {
    const { user } = await loginRequest(credentials)
    setSession({ status: 'authenticated', user, error: '' })
  }

  async function register(details) {
    const { user } = await registerRequest(details)
    setSession({ status: 'authenticated', user, error: '' })
  }

  async function logout() {
    await logoutRequest()
    setSession({ status: 'unauthenticated', user: null, error: '' })
  }

  return (
    <AuthContext.Provider
      value={{
        ...session,
        login,
        register,
        logout,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
