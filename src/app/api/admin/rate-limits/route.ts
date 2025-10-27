import { NextRequest, NextResponse } from 'next/server'
import { RateLimitService } from '@/lib/rateLimitService'

export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json()
    
    if (action === 'reset') {
      RateLimitService.clearAll()
      
      return NextResponse.json({
        success: true,
        message: 'Rate limits cleared for all IPs'
      })
    }
    
    if (action === 'clear-ip') {
      const { ip } = await request.json()
      if (ip) {
        RateLimitService.clearForIp(ip)
        return NextResponse.json({
          success: true,
          message: `Rate limit cleared for IP: ${ip}`
        })
      }
    }
    
    if (action === 'status') {
      const clientIp = request.headers.get('x-forwarded-for') || 'unknown'
      const rateLimit = RateLimitService.checkLimit(clientIp)
      
      return NextResponse.json({
        success: true,
        ip: clientIp,
        rateLimit,
        allLimits: RateLimitService.getStatus()
      })
    }
    
    return NextResponse.json({
      error: 'Invalid action. Use "reset" or "status"'
    }, { status: 400 })
    
  } catch (error) {
    console.error('Rate limit admin error:', error)
    return NextResponse.json({
      error: 'Failed to perform action'
    }, { status: 500 })
  }
}

export async function GET() {
  try {
    const allLimits = RateLimitService.getStatus()
    
    return NextResponse.json({
      success: true,
      message: 'Current rate limit status',
      totalActiveKeys: allLimits.length,
      limits: allLimits
    })
    
  } catch (error) {
    console.error('Rate limit status error:', error)
    return NextResponse.json({
      error: 'Failed to get status'
    }, { status: 500 })
  }
}