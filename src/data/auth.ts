/**
 * Demo authentication data — FRONTEND ONLY.
 * These credentials are for demonstration and are NOT production-secure.
 * Never use real passwords or store real user credentials this way.
 */

export interface DemoAdmin {
  email: string
  password: string // plaintext on purpose — demo credentials only
  name: string
}

export const DEMO_ADMINS: DemoAdmin[] = [
  { email: 'admin@nook.com', password: 'Admin@123', name: 'Store Manager' },
]

// Seeded demo customer (created on first run if missing)
export const DEMO_CUSTOMER = {
  name: 'Demo Customer',
  email: 'demo@nook.com',
  phone: '+91 98765 43210',
  password: 'Demo@123',
}

export const SESSION_KEY = 'nook-session-v1'
export const USERS_KEY = 'nook-users-v1'
export const REMEMBER_KEY = 'nook-remember-email'
