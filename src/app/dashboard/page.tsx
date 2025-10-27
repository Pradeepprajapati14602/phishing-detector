import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import DashboardClient from './DashboardClient'

async function getDashboardData() {
  try {
    const recentChecks = await prisma.urlCheck.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10
    })

    const stats = await prisma.urlCheck.groupBy({
      by: ['verdict'],
      _count: { verdict: true }
    })
    const topBuzz = await prisma.topBuzz.findMany({
      orderBy: { hits: 'desc' },
      take: 5
    })

    return {
      recentChecks,
      stats,
      topBuzz
    }
  } catch (error) {
    console.error('Dashboard data error:', error)
    return {
      recentChecks: [],
      stats: [],
      topBuzz: []
    }
  }
}

export default async function DashboardPage() {
  
  const data = await getDashboardData()

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-black to-gray-950 text-white">
      <Suspense fallback={<div className="p-8">Loading dashboard...</div>}>
        <DashboardClient data={data} />
      </Suspense>
    </div>
  )
}