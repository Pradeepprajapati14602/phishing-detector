import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export async function POST(request: NextRequest) {
  try {
    console.log('📝 Signup API called')
    const body = await request.json()
    console.log('📝 Request body:', { name: body.name, email: body.email, password: '***' })
    
    const { name, email, password } = signupSchema.parse(body)
    console.log('📝 Validation passed')

    const existingUser = await prisma.user.findUnique({
      where: { email }
    })
    console.log('📝 Existing user check:', existingUser ? 'Found existing user' : 'No existing user')

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    console.log('📝 Hashing password...')
    const passwordHash = await bcrypt.hash(password, 12)
    console.log('📝 Password hashed successfully')

    console.log('📝 Creating user in database...')
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      }
    })
    console.log('📝 User created successfully:', { id: user.id, email: user.email })

    return NextResponse.json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      }
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    }

    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    )
  }
}