import { useEffect, useState } from 'react'

interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'instructor' | 'student'
  emailVerified: boolean
  image?: string | null
  createdAt: string
  updatedAt: string
}

interface UserSession {
  user: User | null
  isLoading: boolean
  error: string | null
}

export const useUserSession = (): UserSession => {
  const [userSession, setUserSession] = useState<UserSession>({
    user: null,
    isLoading: true,
    error: null
  })

  useEffect(() => {
    const fetchSession = async () => {
      try {
        setUserSession(prev => ({ ...prev, isLoading: true, error: null }))

        const response = await fetch('/api/auth/session', {
          credentials: 'include', // Include cookies for session management
          headers: {
            'Content-Type': 'application/json',
          },
        })

        const data = await response.json()

        if (response.ok && data.user) {
          setUserSession({
            user: data.user,
            isLoading: false,
            error: null
          })
        } else {
          setUserSession({
            user: null,
            isLoading: false,
            error: data.error || 'Failed to fetch session'
          })
        }
      } catch (error: any) {
        setUserSession({
          user: null,
          isLoading: false,
          error: error.message || 'Failed to fetch session'
        })
      }
    }

    fetchSession()
  }, [])

  return userSession
}

export const useUserRole = (): string => {
  const { user } = useUserSession()
  return user?.role || 'student'
}

// Hook for refreshing session data
export const useRefreshSession = () => {
  const [isRefreshing, setIsRefreshing] = useState(false)

  const refreshSession = async () => {
    setIsRefreshing(true)
    try {
      const response = await fetch('/api/auth/session', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      const data = await response.json()
      setIsRefreshing(false)
      return data
    } catch (error) {
      setIsRefreshing(false)
      throw error
    }
  }

  return { refreshSession, isRefreshing }
}
