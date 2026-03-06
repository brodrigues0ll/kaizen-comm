import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import StudentUser from '@/models/StudentUser'
import {
  verifyPassword,
  signStudentToken,
  buildStudentCookieHeader,
} from '@/lib/studentAuth'

// Generic message for all auth failures — prevents user enumeration
const INVALID_CREDENTIALS_MSG = 'Credenciais inválidas.'

export async function POST(request) {
  try {
    const body = await request.json()
    const { email, password } = body ?? {}

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: INVALID_CREDENTIALS_MSG },
        { status: 401 }
      )
    }

    await connectDB()

    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : ''

    // Explicitly select password field (it has select: false in schema)
    const user = await StudentUser.findOne({ email: normalizedEmail }).select('+password')

    // Always run bcrypt to avoid timing-based user enumeration
    if (!user) {
      await verifyPassword('__dummy__', '$2b$12$irrelevanthashplaceholdervalue00')
      return NextResponse.json(
        { success: false, error: INVALID_CREDENTIALS_MSG },
        { status: 401 }
      )
    }

    const passwordValid = await verifyPassword(password, user.password)
    if (!passwordValid) {
      return NextResponse.json(
        { success: false, error: INVALID_CREDENTIALS_MSG },
        { status: 401 }
      )
    }

    const token = await signStudentToken({
      studentId: user._id.toString(),
      name: user.name,
    })

    const response = NextResponse.json(
      { success: true, name: user.name },
      { status: 200 }
    )
    response.headers.set('Set-Cookie', buildStudentCookieHeader(token))
    return response
  } catch (error) {
    console.error('[student/login] Unexpected error:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor.' },
      { status: 500 }
    )
  }
}
