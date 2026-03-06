import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import StudentUser from '@/models/StudentUser'
import {
  hashPassword,
  signStudentToken,
  buildStudentCookieHeader,
} from '@/lib/studentAuth'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request) {
  try {
    const body = await request.json()
    const { name, email, password } = body ?? {}

    // --- Input validation ---
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      name.trim().length > 100
    ) {
      return NextResponse.json(
        { success: false, error: 'Nome deve ter entre 2 e 100 caracteres.' },
        { status: 400 }
      )
    }

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return NextResponse.json(
        { success: false, error: 'Endereço de e-mail inválido.' },
        { status: 400 }
      )
    }

    if (typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'A senha deve ter no mínimo 6 caracteres.' },
        { status: 400 }
      )
    }

    await connectDB()

    const normalizedEmail = email.trim().toLowerCase()

    const existing = await StudentUser.findOne({ email: normalizedEmail }).lean()
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Este e-mail já está em uso.' },
        { status: 409 }
      )
    }

    const hashedPassword = await hashPassword(password)

    const user = await StudentUser.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    })

    const token = await signStudentToken({
      studentId: user._id.toString(),
      name: user.name,
    })

    const response = NextResponse.json(
      { success: true, name: user.name },
      { status: 201 }
    )
    response.headers.set('Set-Cookie', buildStudentCookieHeader(token))
    return response
  } catch (error) {
    console.error('[student/register] Unexpected error:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor.' },
      { status: 500 }
    )
  }
}
