'use server'

import { redirect } from 'next/navigation'
import { loginAdmin, logoutAdmin, updateAdminCredentials } from '@/lib/auth'

export async function authenticate(
  _prevState: string | null,
  formData: FormData
): Promise<string | null> {
  const email = formData.get('email')?.toString() || ''
  const password = formData.get('password')?.toString() || ''

  if (!email || !password) {
    return 'Zəhmət olmasa email və şifrəni daxil edin. / Please enter email and password.'
  }

  const result = await loginAdmin(email, password)
  if (!result.success) {
    return result.error || 'Giriş uğursuz oldu. / Invalid credentials.'
  }

  redirect('/admin')
}

export async function handleLogout() {
  await logoutAdmin()
  redirect('/login')
}

export async function handleUpdateSecurity(
  _prevState: { success?: boolean; error?: string } | null,
  formData: FormData
) {
  const currentPassword = formData.get('currentPassword')?.toString() || ''
  if (!currentPassword) {
    return { error: 'Təsdiq üçün hazırkı şifrəni daxil edin! / Current password required.' }
  }

  return updateAdminCredentials({
    currentPassword,
    newEmail: formData.get('newEmail')?.toString() || undefined,
    newPassword: formData.get('newPassword')?.toString() || undefined,
    newName: formData.get('newName')?.toString() || undefined,
  })
}
