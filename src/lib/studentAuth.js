import 'server-only'
import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'

const COOKIE_NAME = 'student_token'
const JWT_EXPIRY = '7d'
const BCRYPT_COST = 12

function getJwtSecret() {
  const secret = process.env.STUDENT_JWT_SECRET
  if (!secret) {
    throw new Error('STUDENT_JWT_SECRET environment variable is not defined')
  }
  return new TextEncoder().encode(secret)
}

/**
 * Hash a plaintext password using bcrypt.
 * @param {string} password
 * @returns {Promise<string>}
 */
export async function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_COST)
}

/**
 * Compare a plaintext password against a bcrypt hash.
 * @param {string} password
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash)
}

/**
 * Sign a JWT for a student session.
 * @param {{ studentId: string, name: string }} payload
 * @returns {Promise<string>}
 */
export async function signStudentToken(payload) {
  const secret = getJwtSecret()
  return new SignJWT({ studentId: payload.studentId, name: payload.name })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRY)
    .sign(secret)
}

/**
 * Verify and decode a student JWT.
 * Returns the payload or null if the token is invalid or expired.
 * @param {string} token
 * @returns {Promise<{ studentId: string, name: string } | null>}
 */
export async function verifyStudentToken(token) {
  if (!token) return null
  try {
    const secret = getJwtSecret()
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] })
    if (!payload.studentId || !payload.name) return null
    return { studentId: payload.studentId, name: payload.name }
  } catch {
    return null
  }
}

/**
 * Read the student session from the `student_token` cookie.
 *
 * Can be used in two ways:
 *   1. Server Components / Server Actions – call with no argument:
 *        const session = await getStudentSession()
 *   2. Route Handlers / Middleware helpers – pass the NextRequest object:
 *        const session = await getStudentSession(request)
 *
 * @param {import('next/server').NextRequest} [request]
 * @returns {Promise<{ studentId: string, name: string } | null>}
 */
export async function getStudentSession(request) {
  let token

  if (request) {
    // Route Handler / server-side with explicit request object
    token = request.cookies.get(COOKIE_NAME)?.value
  } else {
    // Server Component or Server Action — use next/headers
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    token = cookieStore.get(COOKIE_NAME)?.value
  }

  return verifyStudentToken(token ?? null)
}

/**
 * Build the Set-Cookie header value for the student_token cookie.
 * Exported so route handlers can set it without duplicating config.
 * @param {string} token
 * @returns {string}
 */
export function buildStudentCookieHeader(token) {
  const maxAge = 7 * 24 * 60 * 60 // 7 days in seconds
  return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax`
}

/**
 * Build a Set-Cookie header that clears the student_token cookie.
 * @returns {string}
 */
export function clearStudentCookieHeader() {
  return `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`
}
