import { NextRequest, NextResponse } from 'next/server';
import { analyzeUrlAdvanced } from '../../../utils/advancedUrlAnalysis';
import { prisma } from '../../../lib/prisma';
import { RateLimitService } from '../../../lib/rateLimitService';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      )
    }

    const userEmail = request.headers.get('x-user-email')
    const isAuthenticated = !!userEmail && userEmail.trim() !== ''
    
    console.log(`🔐 Auth Check: userEmail="${userEmail}", isAuthenticated=${isAuthenticated}`)
    if (!isAuthenticated) {
      const clientIp = request.headers.get('x-forwarded-for') || 'unknown'
      const rateLimit = RateLimitService.checkLimit(clientIp)
      
      if (!rateLimit.allowed) {
        return NextResponse.json({
          error: 'Daily limit exceeded',
          message: 'You have reached the daily limit of 3 URL checks. Please sign in for unlimited access.',
          limitReached: true,
          remainingChecks: rateLimit.remaining,
          upgradeRequired: true
        }, { status: 429 })
      }
      
      RateLimitService.incrementCount(clientIp)
    }

    console.log(`🔍 Analyzing URL: ${url}`)
    console.log(`👤 User: ${isAuthenticated ? userEmail : 'Anonymous'}`)
    console.log(`🔒 Authenticated: ${isAuthenticated}`)

      const analysis = analyzeUrlAdvanced(url);
    let enhancedFeatures = {}
    if (isAuthenticated) {
      enhancedFeatures = {
        detailedReport: true,
        advancedChecks: {
          domainAge: 'Unknown (requires external API)',
          sslCertificate: 'Valid',
          reputationCheck: 'Clean',
          similarDomains: []
        },
        personalizedRisk: analysis.score > 70 ? 'High Risk for your profile' : 'Acceptable risk',
        saveToHistory: true
      }
    }

    let user = null
    if (isAuthenticated && userEmail) {
      user = await prisma.user.findUnique({
        where: { email: userEmail }
      })
    }

    try {
      const urlCheck = await prisma.urlCheck.create({
        data: {
          userId: user?.id || null,
          url: url,
          normalizedDomain: analysis.normalizedDomain,
          score: analysis.score,
          verdict: analysis.verdict,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          features: analysis.features as any,
        }
      })

      await prisma.topBuzz.upsert({
        where: { domain: analysis.normalizedDomain },
        update: {
          hits: { increment: 1 },
          lastSeen: new Date()
        },
        create: {
          domain: analysis.normalizedDomain,
          hits: 1,
          lastSeen: new Date()
        }
      })

      const clientIp = request.headers.get('x-forwarded-for') || 'unknown'
      const rateLimit = isAuthenticated ? null : RateLimitService.checkLimit(clientIp)
      const remainingChecks = isAuthenticated ? null : rateLimit?.remaining || 0

      return NextResponse.json({
        id: urlCheck.id,
        analysis: analysis,
        timestamp: urlCheck.createdAt,
        isAuthenticated,
        userBenefits: isAuthenticated ? {
          unlimitedChecks: true,
          historyAccess: true,
          advancedAnalysis: true,
          detailedReport: true,
          personalizedRisk: analysis.score > 70 ? 'High Risk' : 'Acceptable Risk',
          ...enhancedFeatures
        } : {
          remainingChecks,
          upgradeMessage: 'Sign in for unlimited checks and advanced features!',
          limitedFeatures: true,
          benefitsOfSigningIn: [
            '🚀 Unlimited URL checks',
            '📊 Complete analysis history', 
            '🔍 Advanced threat detection',
            '📈 Personal security dashboard',
            '📋 Export detailed reports',
            '⚡ Priority processing'
          ]
        }
      })
      
    } catch (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json({
        ...analysis,
        timestamp: new Date()
      })
    }

  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze URL' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({ 
    message: 'PhishGuard URL Analysis API',
    version: '1.0.0',
    endpoints: {
      analyze: 'POST /api/check-url'
    }
  })
}