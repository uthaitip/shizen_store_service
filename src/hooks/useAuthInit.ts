import { useEffect } from 'react'
import { authApi } from '../lib/api'
import { useAuthStore } from '../store/authStore'

export function useAuthInit() {
  const { isAuthenticated, setUser, logout } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) return
    authApi.me()
      .then(setUser)
      .catch(() => logout())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
