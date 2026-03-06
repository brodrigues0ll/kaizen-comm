import { NextResponse } from 'next/server'
import { clearStudentCookieHeader } from '@/lib/studentAuth'

export async function POST() {
  const response = NextResponse.json({ success: true }, { status: 200 })
  response.headers.set('Set-Cookie', clearStudentCookieHeader())
  return response
}
