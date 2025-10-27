'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { User, LogOut, Settings } from 'lucide-react'

export default function UserStatus() {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    userEmail: '',
    userName: ''
  })

  const checkAuthState = () => {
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

  useEffect(() => {
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const email = localStorage.getItem('userEmail')
        const name = localStorage.getItem('userName')
        
        setAuthState({
          isAuthenticated: !!email,
          userEmail: email || '',
          userName: name || 'User'
        })
      }
    }, 0)
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'userEmail' || e.key === 'userName') {
        checkAuthState()
      }
    }
    
    const handleAuthChange = () => {
      checkAuthState()
    }
    
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('authStateChanged', handleAuthChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('authStateChanged', handleAuthChange)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userName')
    localStorage.removeItem('isAuthenticated')
    
    setAuthState({
      isAuthenticated: false,
      userEmail: '',
      userName: ''
    })
    
    window.dispatchEvent(new Event('authStateChanged'))
  }

  if (authState.isAuthenticated) {
    return (
      <div className="fixed top-4 right-4 z-50 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {authState.userName.charAt(0).toUpperCase()}
          </div>
          <div className="text-white">
            <div className="text-sm font-medium">{authState.userName}</div>
            <div className="text-xs text-green-400">✅ Premium Access</div>
          </div>
          <div className="flex gap-1 ml-2">
            <Link
              href="/dashboard"
              className="p-1 hover:bg-white/10 rounded text-white/70 hover:text-white transition-colors"
              title="Dashboard"
            >
              <Settings className="w-4 h-4" />
            </Link>
            <button
              onClick={handleLogout}
              className="p-1 hover:bg-white/10 rounded text-white/70 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed top-4 right-4 z-50 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-3">
      <div className="flex items-center gap-2">
        <User className="w-5 h-5 text-white/70" />
        <div className="text-white">
          <div className="text-sm">Guest User</div>
          <div className="text-xs text-amber-400">⚠️ Limited Access (3 checks/day)</div>
        </div>
        <div className="flex gap-2 ml-3">
          <Link
            href="/auth/login"
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/auth/signup"
            className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  )
}