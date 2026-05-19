// USER TYPES
export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: "superadmin" | "admin" | "member"
  orgId: string
  createdAt: Date
}

// ORGANIZATION TYPES
export interface Organization {
  id: string
  name: string
  slug: string
  plan: "free" | "starter" | "pro" | "enterprise"
  logo?: string
  createdAt: Date
}

// API RESPONSE TYPES
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// AUTH TYPES
export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface JwtPayload {
  userId: string
  orgId: string
  role: string
  email: string
}
