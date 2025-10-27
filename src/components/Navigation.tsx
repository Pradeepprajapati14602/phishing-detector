'use client'

import { motion } from 'framer-motion'
import { Shield, Home, BarChart3, LogIn } from 'lucide-react'
import Link from 'next/link'

export default function Navigation() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-md border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Shield className="w-8 h-8 text-[#00FFC6]" />
            <span className="text-xl font-bold bg-gradient-to-r from-[#00FFC6] to-[#0077FF] bg-clip-text text-transparent">
              PhishGuard
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-4">
            <Link 
              href="/"
              className="flex items-center space-x-1 px-3 py-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>

            <Link 
              href="/dashboard"
              className="flex items-center space-x-1 px-3 py-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>

            <Link 
              href="/auth/login"
              className="flex items-center space-x-1 px-4 py-2 rounded-lg bg-gradient-to-r from-[#00FFC6] to-[#0077FF] text-black font-semibold hover:opacity-90 transition-opacity"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>
  )
}