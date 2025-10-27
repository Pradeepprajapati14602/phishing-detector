'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Loader2,
  Info,
  Eye,
  Lock,
  Globe,
  Cpu,
  FileX,
  Zap,
  Target,
  Network,
  AlertOctagon
} from 'lucide-react';

import { AdvancedAnalysisResult } from '@/utils/advancedUrlAnalysis';

export default function AdvancedURLInputCard() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AdvancedAnalysisResult | null>(null);
  const [error, setError] = useState('');
  const [showDetailedAnalysis, setShowDetailedAnalysis] = useState(false);

  useEffect(() => {
    const userEmail = localStorage.getItem('userEmail');
    console.log('🔍 Debug localStorage:', { userEmail });
  }, []);

  const analyzeURL = async () => {
    if (!url.trim()) {
      setError('Please enter a URL to analyze');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const userEmail = localStorage.getItem('userEmail');
      
      const response = await fetch('/api/check-url', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-email': userEmail || ''
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json();
      console.log('🔍 API Response:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setResult(data.analysis);
      console.log('✅ Analysis result set:', data.analysis);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getVerdictIcon = (verdict: string) => {
    switch (verdict) {
      case 'SAFE': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'SUSPICIOUS': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'PHISHING': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'SAFE': return 'text-green-300 bg-green-500/20 border-green-500/30';
      case 'SUSPICIOUS': return 'text-yellow-300 bg-yellow-500/20 border-yellow-500/30';
      case 'PHISHING': return 'text-red-300 bg-red-500/20 border-red-500/30';
      default: return 'text-gray-300 bg-gray-500/20 border-gray-500/30';
    }
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'LOW': return 'bg-green-500/30 text-green-300';
      case 'MEDIUM': return 'bg-yellow-500/30 text-yellow-300';
      case 'HIGH': return 'bg-orange-500/30 text-orange-300';
      case 'CRITICAL': return 'bg-red-500/30 text-red-300';
      default: return 'bg-gray-500/30 text-gray-300';
    }
  };

  const getCategoryIcon = (reason: string) => {
    if (reason.includes('🔒') || reason.includes('HTTPS')) return <Lock className="w-4 h-4" />;
    if (reason.includes('🌐') || reason.includes('IP')) return <Globe className="w-4 h-4" />;
    if (reason.includes('🎲') || reason.includes('random')) return <Cpu className="w-4 h-4" />;
    if (reason.includes('🧾') || reason.includes('file')) return <FileX className="w-4 h-4" />;
    if (reason.includes('🎭') || reason.includes('brand')) return <Target className="w-4 h-4" />;
    if (reason.includes('⚠️')) return <AlertOctagon className="w-4 h-4" />;
    return <Network className="w-4 h-4" />;
  };

  return (
    <div className="w-full">
      {/* Input Section */}

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-8 mb-8"
      >
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="url" className="block text-sm font-medium text-white/90 mb-2">
              Enter URL to analyze
            </label>
            <input
              id="url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-[#00FFC6] focus:border-[#00FFC6] transition-colors text-white placeholder-white/50"
              onKeyPress={(e) => e.key === 'Enter' && !loading && analyzeURL()}
            />
          </div>
          <button
            onClick={analyzeURL}
            disabled={loading}
            className="bg-gradient-to-r from-[#00FFC6] to-[#0077FF] hover:from-[#00E6B3] hover:to-[#0066E6] disabled:opacity-50 text-black px-8 py-3 rounded-xl font-medium transition-all flex items-center gap-2 whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                Analyze URL
              </>
            )}
          </button>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300"
          >
            {error}
          </motion.div>
        )}
      </motion.div>

      {/* Results Section */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Main Result Card */}
            <div className={`rounded-2xl p-8 border-2 ${getVerdictColor(result.verdict)}`}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  {getVerdictIcon(result.verdict)}
                  <div>
                    <h3 className="text-2xl font-bold">{result.verdict}</h3>
                    <p className="text-sm opacity-75">{result.normalizedDomain}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{result.score}/100</div>
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(result.riskLevel)}`}>
                    {result.riskLevel} RISK
                  </div>
                </div>
              </div>

              {/* Score Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2 text-white/90">
                  <span>Security Score</span>
                  <span className="font-medium">{result.score}%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.score}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-3 rounded-full ${
                      result.score >= 80 ? 'bg-green-400' :
                      result.score >= 60 ? 'bg-yellow-400' :
                      result.score >= 30 ? 'bg-orange-400' : 'bg-red-400'
                    }`}
                  />
                </div>
              </div>

              {/* Quick Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2 text-white/90">
                    <AlertTriangle className="w-4 h-4" />
                    Key Issues ({result.detailedReasons.length})
                  </h4>
                  <div className="space-y-1">
                    {result.detailedReasons.slice(0, 3).map((reason, index) => (
                      <div key={index} className="text-sm flex items-center gap-2 text-white/80">
                        {getCategoryIcon(reason)}
                        <span>{reason}</span>
                      </div>
                    ))}
                    {result.detailedReasons.length > 3 && (
                      <div className="text-sm text-white/60">
                        +{result.detailedReasons.length - 3} more issues
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2 text-white/90">
                    <Zap className="w-4 h-4" />
                    Recommendations ({result.recommendations.length})
                  </h4>
                  <div className="space-y-1">
                    {result.recommendations.slice(0, 3).map((rec, index) => (
                      <div key={index} className="text-sm text-white/80">
                        • {rec}
                      </div>
                    ))}
                    {result.recommendations.length > 3 && (
                      <div className="text-sm text-white/60">
                        +{result.recommendations.length - 3} more recommendations
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Detailed Analysis Toggle */}
              <div className="mt-6 pt-6 border-t border-white/20">
                <button
                  onClick={() => setShowDetailedAnalysis(!showDetailedAnalysis)}
                  className="flex items-center gap-2 text-sm font-medium hover:underline text-white/90 hover:text-white"
                >
                  <Eye className="w-4 h-4" />
                  {showDetailedAnalysis ? 'Hide' : 'Show'} Detailed Technical Analysis
                </button>
              </div>
            </div>

            {/* Detailed Analysis */}
            <AnimatePresence>
              {showDetailedAnalysis && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 overflow-hidden"
                >
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
                      <Cpu className="w-5 h-5 text-[#00FFC6]" />
                      Advanced Technical Analysis
                    </h3>

                    {/* Feature Categories */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* Protocol & Security */}
                      <div className="bg-blue-500/20 rounded-xl p-4 border border-blue-500/30">
                        <h4 className="font-semibold flex items-center gap-2 mb-3 text-blue-300">
                          <Lock className="w-4 h-4 text-blue-400" />
                          Protocol & Security
                        </h4>
                        <div className="space-y-2 text-sm text-white/80">
                          <div className="flex justify-between">
                            <span>HTTPS</span>
                            <span className={result.features.hasHttps ? 'text-green-400' : 'text-red-400'}>
                              {result.features.hasHttps ? '✓' : '✗'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Unusual Port</span>
                            <span className={result.features.hasUnusualPort ? 'text-red-400' : 'text-green-400'}>
                              {result.features.hasUnusualPort ? '✗' : '✓'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Domain Analysis */}
                      <div className="bg-green-500/20 rounded-xl p-4 border border-green-500/30">
                        <h4 className="font-semibold flex items-center gap-2 mb-3 text-green-300">
                          <Globe className="w-4 h-4 text-green-400" />
                          Domain Analysis
                        </h4>
                        <div className="space-y-2 text-sm text-white/80">
                          <div className="flex justify-between">
                            <span>IP Address</span>
                            <span className={result.features.hasIpAddress ? 'text-red-400' : 'text-green-400'}>
                              {result.features.hasIpAddress ? '⚠️' : '✓'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Subdomains</span>
                            <span className="text-white/60">{result.features.subdomainCount}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Suspicious TLD</span>
                            <span className={result.features.hasSuspiciousTld ? 'text-red-400' : 'text-green-400'}>
                              {result.features.hasSuspiciousTld ? '⚠️' : '✓'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* URL Structure */}
                      <div className="bg-yellow-500/20 rounded-xl p-4 border border-yellow-500/30">
                        <h4 className="font-semibold flex items-center gap-2 mb-3 text-yellow-300">
                          <Network className="w-4 h-4 text-yellow-400" />
                          URL Structure
                        </h4>
                        <div className="space-y-2 text-sm text-white/80">
                          <div className="flex justify-between">
                            <span>Length</span>
                            <span className="text-white/60">{result.features.urlLength} chars</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Entropy</span>
                            <span className="text-white/60">{result.features.entropy.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>@ Symbol</span>
                            <span className={result.features.hasAtSymbol ? 'text-red-400' : 'text-green-400'}>
                              {result.features.hasAtSymbol ? '⚠️' : '✓'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Encoding & Unicode */}
                      <div className="bg-purple-500/20 rounded-xl p-4 border border-purple-500/30">
                        <h4 className="font-semibold flex items-center gap-2 mb-3 text-purple-300">
                          <Cpu className="w-4 h-4 text-purple-400" />
                          Encoding Analysis
                        </h4>
                        <div className="space-y-2 text-sm text-white/80">
                          <div className="flex justify-between">
                            <span>Punycode</span>
                            <span className={result.features.hasPunycode ? 'text-red-400' : 'text-green-400'}>
                              {result.features.hasPunycode ? '⚠️' : '✓'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Homograph</span>
                            <span className={result.features.hasHomographAttack ? 'text-red-400' : 'text-green-400'}>
                              {result.features.hasHomographAttack ? '⚠️' : '✓'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* File Analysis */}
                      <div className="bg-red-500/20 rounded-xl p-4 border border-red-500/30">
                        <h4 className="font-semibold flex items-center gap-2 mb-3 text-red-300">
                          <FileX className="w-4 h-4 text-red-400" />
                          File Analysis
                        </h4>
                        <div className="space-y-2 text-sm text-white/80">
                          <div className="flex justify-between">
                            <span>Double Extension</span>
                            <span className={result.features.hasDoubleExtension ? 'text-red-400' : 'text-green-400'}>
                              {result.features.hasDoubleExtension ? '⚠️' : '✓'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Executable</span>
                            <span className={result.features.hasExecutableExtension ? 'text-red-400' : 'text-green-400'}>
                              {result.features.hasExecutableExtension ? '⚠️' : '✓'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Brand Impersonation */}
                      <div className="bg-orange-500/20 rounded-xl p-4 border border-orange-500/30">
                        <h4 className="font-semibold flex items-center gap-2 mb-3 text-orange-300">
                          <Target className="w-4 h-4 text-orange-400" />
                          Brand Analysis
                        </h4>
                        <div className="space-y-2 text-sm text-white/80">
                          <div className="flex justify-between">
                            <span>Brand Keywords</span>
                            <span className={result.features.hasBrandKeywords ? 'text-orange-400' : 'text-green-400'}>
                              {result.features.hasBrandKeywords ? '⚠️' : '✓'}
                            </span>
                          </div>
                          {result.features.suspectedBrand && (
                            <div className="flex justify-between">
                              <span>Suspected Brand</span>
                              <span className="text-red-400 capitalize">{result.features.suspectedBrand}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span>Impersonation Score</span>
                            <span className="text-white/60">{result.features.impersonationScore}/100</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Full Detailed Reasons */}
                    {result.detailedReasons.length > 0 && (
                      <div className="mt-6 pt-6 border-t border-white/20">
                        <h4 className="font-semibold mb-3 text-white">All Detected Issues:</h4>
                        <div className="space-y-2">
                          {result.detailedReasons.map((reason, index) => (
                            <div key={index} className="flex items-start gap-3 p-3 bg-white/5 rounded-lg border border-white/10">
                              {getCategoryIcon(reason)}
                              <span className="text-sm text-white/80">{reason}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Full Recommendations */}
                    {result.recommendations.length > 0 && (
                      <div className="mt-6 pt-6 border-t border-white/20">
                        <h4 className="font-semibold mb-3 text-white">Security Recommendations:</h4>
                        <div className="space-y-2">
                          {result.recommendations.map((rec, index) => (
                            <div key={index} className="flex items-start gap-3 p-3 bg-[#00FFC6]/10 rounded-lg border border-[#00FFC6]/20">
                              <Zap className="w-4 h-4 text-[#00FFC6] mt-0.5 shrink-0" />
                              <span className="text-sm text-white/80">{rec}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}