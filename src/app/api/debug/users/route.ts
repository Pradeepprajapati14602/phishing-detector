import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    console.log('🔍 Debug: Fetching all users from database...')
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: {
          select: {
            urlChecks: true
          }
        }
      }
    })
    
    console.log('🔍 Debug: Found users:', users.length)
    console.log('🔍 Debug: Users data:', JSON.stringify(users, null, 2))
    
    const totalCount = await prisma.user.count()
    console.log('🔍 Debug: Total user count:', totalCount)
    
    return NextResponse.json({
      success: true,
      totalUsers: totalCount,
      users: users,
      message: `Found ${totalCount} users in database`
    })
    
  } catch (error) {
    console.error('🔍 Debug: Database error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch users',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function POST() {
  try {
    console.log('🔍 Debug: Creating test user...')
    
    const testUser = await prisma.user.create({
      data: {
        name: 'Test User Debug',
        email: `test.debug.${Date.now()}@example.com`,
        passwordHash: 'dummy_hash_for_testing'
      }
    })
    
    console.log('🔍 Debug: Test user created:', testUser)
    
    return NextResponse.json({
      success: true,
      message: 'Test user created successfully',
      user: testUser
    })
    
  } catch (error) {
    console.error('🔍 Debug: Error creating test user:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to create test user',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}