import type { UserProfile } from '../types/user'

const TOKEN_KEY = 'personal-system-token'
const USER_KEY = 'personal-system-user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser(): UserProfile | null {
  const storedUser = localStorage.getItem(USER_KEY)
  if (!storedUser) {
    return null
  }

  try {
    return JSON.parse(storedUser) as UserProfile
  } catch {
    clearAuth()
    return null
  }
}

export function saveAuth(token: string, user: UserProfile) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}
