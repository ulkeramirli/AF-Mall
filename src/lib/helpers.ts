import type { AdminUser, MallSettings } from '@/types'

export const DEFAULT_ADMIN: AdminUser & { password: string } = {
  email: 'admin@afmall.az',
  password: 'password123',
  name: 'Admin Director',
  role: 'Superadmin',
}

export const DEFAULT_MALL_INFO: MallSettings = {
  name: 'AF Mall',
  tagline: 'Premium Shopping & Leisure Destination',
  phone: '+994 12 404 00 00',
  email: 'info@afmall.az',
  address: 'Samad Vurgun 34, Baku, Azerbaijan',
  workingHours: '10:00 - 22:00 (Daily)',
  announcement: {
    enabled: true,
    text: "Welcome to AF Mall — Baku's premier shopping and leisure destination.",
    type: 'info',
  },
}

export function toSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

export function getErrorMessage(err: unknown, fallback = 'Xəta baş verdi.'): string {
  if (err instanceof Error && err.message) return err.message
  if (typeof err === 'string' && err) return err
  return fallback
}
