'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface AuthState {
  isAuthenticated: boolean
  userEmail: string
  userName: string
}

interface AuthContextType {
  authState: AuthState
  login: (email: string, name: string) => void
  logout: () => void
  updateAuthState: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    userEmail: '',
    userName: ''
  })

  const updateAuthState = () => {
    if (typeof window !== 'undefined') {
      const email = localStorage.getItem('userEmail')
      const name = localStorage.getItem('userName')
      
      setAuthState({
        isAuthenticated: !!email,
        userEmail: email || '',
        userName: name || 'User'
      })
    }
  }

  const login = (email: string, name: string) => {
    localStorage.setItem('userEmail', email)
    localStorage.setItem('userName', name)
    localStorage.setItem('isAuthenticated', 'true')
    
    setAuthState({
      isAuthenticated: true,
      userEmail: email,
      userName: name
    })
  }

  const logout = () => {
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userName')
    localStorage.removeItem('isAuthenticated')
    
    setAuthState({
      isAuthenticated: false,
      userEmail: '',
      userName: ''
    })
  }

  useEffect(() => {
    const checkInitialAuth = () => {
      if (typeof window !== 'undefined') {
        const email = localStorage.getItem('userEmail')
        const name = localStorage.getItem('userName')
        
        if (email) {
          setAuthState({
            isAuthenticated: true,
            userEmail: email,
            userName: name || 'User'
          })
        }
      }
    }
    
    setTimeout(checkInitialAuth, 0)
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'userEmail' || e.key === 'userName' || e.key === 'isAuthenticated') {
        updateAuthState()
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    const handleAuthChange = () => {
      updateAuthState()
    }
    
    window.addEventListener('authStateChanged', handleAuthChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('authStateChanged', handleAuthChange)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ authState, login, logout, updateAuthState }}>
      {children}
    </AuthContext.Provider>
  )
}