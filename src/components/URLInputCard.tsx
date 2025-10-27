'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Shield, AlertTriangle, X } from 'lucide-react'
import { getVerdictColor, getScoreColor } from '@/utils/urlAnalysis'

interface AnalysisResult {
  score: number
  verdict: 'SAFE' | 'SUSPICIOUS' | 'PHISHING'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  features: Record<string, any>
  normalizedDomain: string
  timestamp: string
  isAuthenticated: boolean
  userBenefits?: {
    unlimitedChecks?: boolean
    historyAccess?: boolean
    advancedAnalysis?: boolean
    remainingChecks?: number
    upgradeMessage?: string
    limitedFeatures?: boolean
    benefitsOfSigningIn?: string[]
  }
  error?: string
  message?: string
  limitReached?: boolean
  upgradeRequired?: boolean
}

export default function URLInputCard() {
  const [url, setUrl] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const analyzeUrl = async () => {
    if (!url.trim()) return

    setIsAnalyzing(true)
    setError(null)

    try {
      const response = await fetch('/api/check-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': localStorage.getItem('userEmail') || '',
        },
        body: JSON.stringify({ url: url.trim() }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        if (data.limitReached) {
          setError(`${data.message} 🔒`)
          setResult(data)
          return
        }
        throw new Error(data.error || 'Analysis failed')
      }

      setResult(data)
    } catch (err) {
      setError('Failed to analyze URL. Please try again.')
      console.error('Analysis error:', err)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isAnalyzing) {
      analyzeUrl()
    }
  }

  const clearResult = () => {
    setResult(null)
    setError(null)
    setUrl('')
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Input Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter URL to analyze (e.g., https://suspicious-site.com)"
              className="w-full bg-black/20 border border-white/30 rounded-lg px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:border-[#00FFC6] transition-colors"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={analyzeUrl}
            disabled={isAnalyzing || !url.trim()}
            className="bg-gradient-to-r from-[#00FFC6] to-[#0077FF] text-black font-semibold px-6 py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isAnalyzing ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-black border-t-transparent rounded-full"
              />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 text-red-200"
        >
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        </motion.div>
      )}

      {/* Result Card */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-2xl"
        >
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold text-white">Analysis Result</h3>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={clearResult}
              className="text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          <div className="space-y-4">
            {/* Score and Verdict */}
            {result.score !== undefined && result.verdict && (
              <div className="flex items-center justify-between">
                <div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring" }}
                    className="text-4xl font-bold mb-1"
                    style={{ color: getScoreColor(result.score) }}
                  >
                    {result.score}/100
                  </motion.div>
                  <div className="text-white/80 text-sm">Security Score</div>
                </div>
              
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: "spring" }}
                className="px-4 py-2 rounded-full text-sm font-semibold border-2"
                style={{
                  color: getVerdictColor(result.verdict),
                  borderColor: getVerdictColor(result.verdict),
                  backgroundColor: `${getVerdictColor(result.verdict)}20`
                }}
              >
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4" />
                  <span>{result.verdict}</span>
                </div>
              </motion.div>
              </div>
            )}

            {/* Domain */}
            {result.normalizedDomain && (
              <div className="bg-black/20 rounded-lg p-3">
                <div className="text-white/60 text-sm mb-1">Analyzed Domain</div>
                <div className="text-white font-mono break-all">{result.normalizedDomain}</div>
              </div>
            )}

            {/* Progress Bar */}
            {result.score !== undefined && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-white/80">Risk Assessment</span>
                  <span className="text-white/60">{result.score}%</span>
                </div>
                <div className="bg-black/30 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.score}%` }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: getScoreColor(result.score) }}
                  />
                </div>
              </div>
            )}

            {/* Features */}
            {result.features && (
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-white/80">HTTPS</span>
                  <span className={result.features.hasHttps ? "text-green-400" : "text-red-400"}>
                    {result.features.hasHttps ? "✓" : "✗"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/80">Suspicious TLD</span>
                  <span className={result.features.hasSuspiciousTld ? "text-red-400" : "text-green-400"}>
                    {result.features.hasSuspiciousTld ? "✗" : "✓"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/80">IP Address</span>
                  <span className={result.features.hasIpAddress ? "text-red-400" : "text-green-400"}>
                    {result.features.hasIpAddress ? "✗" : "✓"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/80">URL Length</span>
                  <span className="text-white/60">{result.features.urlLength}</span>
                </div>
              </div>
            )}

            {/* User Benefits Section */}
            {result.userBenefits && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="mt-6 pt-4 border-t border-white/10"
              >
                {result.isAuthenticated ? (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                    <h4 className="text-green-400 font-semibold mb-2 flex items-center gap-2">
                      ✅ Premium User Benefits Active
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-sm text-green-300">
                      <div>🚀 Unlimited checks</div>
                      <div>📊 Full history</div>
                      <div>🔍 Advanced analysis</div>
                      <div>📈 Personal dashboard</div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
                    <h4 className="text-amber-400 font-semibold mb-2 flex items-center gap-2">
                      🔒 Limited Access
                    </h4>
                    <div className="text-amber-300 text-sm mb-3">
                      {result.userBenefits.remainingChecks !== undefined && (
                        <p>Remaining checks today: <span className="font-bold">{result.userBenefits.remainingChecks}/3</span></p>
                      )}
                      <p className="text-amber-200 mt-1">{result.userBenefits.upgradeMessage}</p>
                    </div>
                    
                    {result.userBenefits.benefitsOfSigningIn && (
                      <div>
                        <p className="text-white font-medium mb-2">🎯 Sign In Benefits:</p>
                        <div className="grid grid-cols-1 gap-1 text-xs text-amber-200">
                          {result.userBenefits.benefitsOfSigningIn.map((benefit, index) => (
                            <div key={index}>{benefit}</div>
                          ))}
                        </div>
                        
                        <div className="flex gap-2 mt-4">
                          <button
                            onClick={() => window.location.href = '/signin'}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            Sign In
                          </button>
                          <button
                            onClick={() => window.location.href = '/signup'}
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            Sign Up Free
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </motion.div>
      )}

      {/* Limit Reached Modal */}
      {result?.limitReached && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setResult(null)}
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="bg-slate-800 p-6 rounded-2xl max-w-md w-full border border-red-500/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Daily Limit Reached!</h3>
              <p className="text-red-300 mb-4">{result.message}</p>
              
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-4">
                <p className="text-red-200 text-sm mb-3">🎯 Unlock unlimited access:</p>
                <div className="grid grid-cols-1 gap-1 text-xs text-red-200">
                  <div>🚀 Unlimited URL checks</div>
                  <div>📊 Complete analysis history</div>
                  <div>🔍 Advanced threat detection</div>
                  <div>📈 Personal security dashboard</div>
                </div>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => window.location.href = '/signin'}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => window.location.href = '/signup'}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Create Account
                </button>
              </div>
              
              <button
                onClick={() => setResult(null)}
                className="text-white/60 hover:text-white text-sm mt-4 underline"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}