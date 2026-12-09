import { cookies } from 'next/headers'
import { getDb, saveDb, logActivity } from './actions'
import { DEFAULT_ADMIN } from './helpers'
import { AdminUser } from '@/types'

const SESSION_COOKIE = 'af_admin_session'
const SESSION_MAX_AGE = 7 * 24 * 60 * 60

interface SessionPayload {
  email: string
  name: string
  role: string
  expiresAt: number
}

function encodeSession(payload: SessionPayload): string {
  return Buffer.from(JSON.stringify(payload)).toString('base64url')
}

function decodeSession(token: string): SessionPayload | null {
  try {
    const raw = Buffer.from(token, 'base64url').toString('utf8')
    const parsed = JSON.parse(raw) as SessionPayload
    if (!parsed?.email || !parsed.expiresAt || Date.now() > parsed.expiresAt) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

async function setSessionCookie(admin: Pick<AdminUser, 'email' | 'name' | 'role'>) {
  const token = encodeSession({
    email: admin.email,
    name: admin.name,
    role: admin.role || 'Superadmin',
    expiresAt: Date.now() + SESSION_MAX_AGE * 1000,
  })

  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
}

export async function getAdminSession(): Promise<AdminUser | null> {
  try {
    const store = await cookies()
    const token = store.get(SESSION_COOKIE)?.value
    if (!token) return null

    const session = decodeSession(token)
    if (!session) return null

    const db = await getDb()
    const admin = db.admin || DEFAULT_ADMIN
    if (session.email.toLowerCase() !== admin.email.toLowerCase()) {
      return null
    }

    return {
      email: admin.email,
      name: admin.name || DEFAULT_ADMIN.name,
      role: admin.role || DEFAULT_ADMIN.role,
      avatar: admin.avatar,
    }
  } catch (err) {
    console.error('getAdminSession error:', err)
    return null
  }
}

export async function loginAdmin(
  emailInput: string,
  passwordInput: string
): Promise<{ success: boolean; error?: string }> {
  const db = await getDb()
  const admin = db.admin || DEFAULT_ADMIN

  const email = emailInput.trim().toLowerCase()
  const password = passwordInput.trim()

  if (email !== admin.email.toLowerCase() || password !== admin.password) {
    return { success: false, error: 'Yanlış email və ya şifrə! / Invalid email or password' }
  }

  await setSessionCookie(admin)
  await logActivity('Admin Login', `Admin signed into dashboard (${admin.email})`, admin.name)
  return { success: true }
}

export async function logoutAdmin(): Promise<void> {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}

export async function updateAdminCredentials(params: {
  currentPassword: string
  newEmail?: string
  newPassword?: string
  newName?: string
}): Promise<{ success: boolean; error?: string }> {
  const db = await getDb()
  const admin = db.admin || { ...DEFAULT_ADMIN }

  if (params.currentPassword !== admin.password) {
    return { success: false, error: 'Hazırkı şifrə yanlışdır! / Current password is incorrect' }
  }

  if (params.newEmail && params.newEmail.trim().length > 3) {
    admin.email = params.newEmail.trim().toLowerCase()
  }
  if (params.newPassword && params.newPassword.trim().length >= 6) {
    admin.password = params.newPassword.trim()
  }
  if (params.newName && params.newName.trim().length > 0) {
    admin.name = params.newName.trim()
  }

  db.admin = admin
  await saveDb(db)
  await logActivity('Security Updated', 'Admin credentials updated', admin.name)
  await setSessionCookie(admin)

  return { success: true }
}
