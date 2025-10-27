'use client'

import { motion } from 'framer-motion'
import { Shield, Activity, TrendingUp, Clock, Eye, AlertTriangle } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { getVerdictColor } from '@/utils/urlAnalysis'

interface DashboardData {
  recentChecks: Array<{
    id: string
    url: string
    normalizedDomain: string
    score: number
    verdict: string
    createdAt: Date
  }>
  stats: Array<{
    verdict: string
    _count: { verdict: number }
  }>
  topBuzz: Array<{
    domain: string
    hits: number
    lastSeen: Date
  }>
}

interface Props {
  data: DashboardData
}

export default function DashboardClient({ data }: Props) {
  const { recentChecks, stats, topBuzz } = data

  const chartData = stats.map(stat => ({
    name: stat.verdict,
    value: stat._count.verdict,
    color: getVerdictColor(stat.verdict)
  }))

  const totalChecks = stats.reduce((acc, stat) => acc + stat._count.verdict, 0)

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-[#00FFC6] to-[#0077FF] bg-clip-text text-transparent">
            Security Dashboard
          </h1>
          <p className="text-white/70">Monitor your URL analysis history and security insights</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Total Scans</p>
                <p className="text-2xl font-bold text-white">{totalChecks}</p>
              </div>
              <Activity className="w-8 h-8 text-[#00FFC6]" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Threats Detected</p>
                <p className="text-2xl font-bold text-red-400">
                  {stats.find(s => s.verdict === 'PHISHING')?._count.verdict || 0}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Safe URLs</p>
                <p className="text-2xl font-bold text-green-400">
                  {stats.find(s => s.verdict === 'SAFE')?._count.verdict || 0}
                </p>
              </div>
              <Shield className="w-8 h-8 text-green-400" />
            </div>
          </motion.div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pie Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6"
          >
            <h3 className="text-xl font-semibold mb-4 text-white flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-[#00FFC6]" />
              Security Analysis Distribution
            </h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-300 flex items-center justify-center text-white/50">
                No data available
              </div>
            )}
          </motion.div>

          {/* Top Buzz */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6"
          >
            <h3 className="text-xl font-semibold mb-4 text-white flex items-center">
              <Eye className="w-5 h-5 mr-2 text-[#0077FF]" />
              Top Flagged Domains
            </h3>
            <div className="space-y-3">
              {topBuzz.length > 0 ? (
                topBuzz.map((domain, index) => (
                  <motion.div
                    key={domain.domain}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="flex items-center justify-between bg-black/20 rounded-lg p-3"
                  >
                    <div>
                      <p className="text-white font-mono text-sm">{domain.domain}</p>
                      <p className="text-white/50 text-xs">
                        Last seen: {new Date(domain.lastSeen).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[#00FFC6] font-semibold">{domain.hits}</p>
                      <p className="text-white/50 text-xs">hits</p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-white/50 text-center py-4">
                  No domains flagged yet
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Recent Checks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6"
        >
          <h3 className="text-xl font-semibold mb-4 text-white flex items-center">
            <Clock className="w-5 h-5 mr-2 text-[#00FFC6]" />
            Recent URL Checks
          </h3>
          <div className="overflow-x-auto">
            {recentChecks.length > 0 ? (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/20">
                    <th className="text-left py-2 text-white/80">URL</th>
                    <th className="text-left py-2 text-white/80">Score</th>
                    <th className="text-left py-2 text-white/80">Verdict</th>
                    <th className="text-left py-2 text-white/80">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentChecks.map((check) => (
                    <tr key={check.id} className="border-b border-white/10">
                      <td className="py-3 text-white/90 font-mono text-sm max-w-xs truncate">
                        {check.url}
                      </td>
                      <td className="py-3">
                        <span 
                          className="font-semibold"
                          style={{ color: getVerdictColor(check.verdict) }}
                        >
                          {check.score}/100
                        </span>
                      </td>
                      <td className="py-3">
                        <span 
                          className="px-2 py-1 rounded-full text-xs font-semibold"
                          style={{
                            color: getVerdictColor(check.verdict),
                            backgroundColor: `${getVerdictColor(check.verdict)}20`
                          }}
                        >
                          {check.verdict}
                        </span>
                      </td>
                      <td className="py-3 text-white/60 text-sm">
                        {new Date(check.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-white/50 text-center py-8">
                No URL checks yet. Start analyzing URLs to see your history here.
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}