const urlCheckLimits = new Map<string, { count: number, resetTime: number }>()

export class RateLimitService {
  static getLimitKey(clientIp: string): string {
    const today = new Date().toDateString()
    return `${clientIp}-${today}`
  }

  static checkLimit(clientIp: string): { 
    allowed: boolean, 
    remaining: number, 
    resetTime: number,
    limitReached: boolean 
  } {
    const limitKey = this.getLimitKey(clientIp)
    const currentLimit = urlCheckLimits.get(limitKey) || { 
      count: 0, 
      resetTime: Date.now() + 24 * 60 * 60 * 1000 
    }
    
    if (Date.now() > currentLimit.resetTime) {
      currentLimit.count = 0
      currentLimit.resetTime = Date.now() + 24 * 60 * 60 * 1000
    }
    
    const remaining = Math.max(0, 3 - currentLimit.count)
    const limitReached = currentLimit.count >= 3
    
    return {
      allowed: !limitReached,
      remaining,
      resetTime: currentLimit.resetTime,
      limitReached
    }
  }

  static incrementCount(clientIp: string): void {
    const limitKey = this.getLimitKey(clientIp)
    const currentLimit = urlCheckLimits.get(limitKey) || { 
      count: 0, 
      resetTime: Date.now() + 24 * 60 * 60 * 1000 
    }
    
    currentLimit.count += 1
    urlCheckLimits.set(limitKey, currentLimit)
  }

  static clearAll(): void {
    urlCheckLimits.clear()
  }

  static getStatus(): Array<{ key: string, count: number, resetTime: string, expired: boolean }> {
    return Array.from(urlCheckLimits.entries()).map(([key, value]) => ({
      key,
      count: value.count,
      resetTime: new Date(value.resetTime).toLocaleString(),
      expired: Date.now() > value.resetTime
    }))
  }

  static clearForIp(clientIp: string): void {
    const limitKey = this.getLimitKey(clientIp)
    urlCheckLimits.delete(limitKey)
  }
}