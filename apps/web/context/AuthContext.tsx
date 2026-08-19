"use client"
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode
} from "react"
import { useRouter } from "next/navigation"
import { apiUrl } from "@/lib/api"

export interface DbUser {
  id:            string
  email:         string
  name:          string
  role:          string
  orgId:         string
  emailVerified: boolean
  createdAt:     string
  avatar?:       string
}

export interface Org {
  id:        string
  name:      string
  slug:      string
  plan:      string
  ownerId:   string
  createdAt: string
}

// Minimal user shape exposed to the app (no Firebase dependency)
export interface AuthUser {
  uid:   string
  email: string
  role:  string
  orgId: string
}

interface AuthContextType {
  user:        AuthUser | null
  dbUser:      DbUser | null
  org:         Org | null
  loading:     boolean
  logout:      () => Promise<void>
  getToken:    () => Promise<string | null>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user:        null,
  dbUser:      null,
  org:         null,
  loading:     true,
  logout:      async () => {},
  getToken:    async () => null,
  refreshUser: async () => {},
})

const getCookieToken = (): string | null => {
  if (typeof document === "undefined") return null
  const match = document.cookie.match(/(?:^|; )token=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}

const parseTokenUser = (token: string): AuthUser | null => {
  try {
    if (token.startsWith("mock-token-")) {
      const b64 = token.replace("mock-token-", "")
      const payload = JSON.parse(atob(b64))
      return {
        uid:   payload.user_id || "dev-user",
        email: payload.email   || "dev@nexaos.io",
        role:  payload.role    || "admin",
        orgId: payload.orgId   || "dev-org",
      }
    }
    // Real Firebase JWT: parse middle segment
    const [, payloadB64] = token.split(".")
    if (payloadB64) {
      const payload = JSON.parse(atob(payloadB64.replace(/-/g, "+").replace(/_/g, "/")))
      return {
        uid:   payload.user_id || payload.sub || "unknown",
        email: payload.email   || "",
        role:  payload.role    || "member",
        orgId: payload.orgId   || "",
      }
    }
  } catch {
    // ignore parse errors
  }
  return null
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user,    setUser]    = useState<AuthUser | null>(null)
  const [dbUser,  setDbUser]  = useState<DbUser | null>(null)
  const [org,     setOrg]     = useState<Org | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const fetchUserDataWithToken = async (token: string) => {
    try {
      const res = await fetch(apiUrl("/api/auth/me"), {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const result = await res.json()
        if (result.success) {
          setDbUser(result.data.user  ?? null)
          setOrg(result.data.org     ?? null)
          return
        }
      }
    } catch (error) {
      console.error("Error fetching user data:", error)
    }
    setDbUser(null)
    setOrg(null)
  }

  const initAuth = async () => {
    const token = getCookieToken()
    if (token) {
      const parsed = parseTokenUser(token)
      setUser(parsed)
      await fetchUserDataWithToken(token)
    } else {
      setUser(null)
      setDbUser(null)
      setOrg(null)
    }
    setLoading(false)
  }

  useEffect(() => {
    initAuth()
    // Re-run when the cookie changes (e.g. after login in another tab)
    const interval = setInterval(() => {
      const token = getCookieToken()
      const tokenUser = token ? parseTokenUser(token) : null
      const currentUid = user?.uid ?? null
      if ((tokenUser?.uid ?? null) !== currentUid) {
        initAuth()
      }
    }, 5000)
    return () => clearInterval(interval)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const logout = async () => {
    // Optionally sign out from Firebase if available
    try {
      const { auth } = await import("@/lib/firebase")
      const { signOut } = await import("firebase/auth")
      await signOut(auth)
    } catch {
      // ignore – running without Firebase Auth in dev
    }
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax;"
    setUser(null)
    setDbUser(null)
    setOrg(null)
    router.push("/login")
  }

  const getToken = async (): Promise<string | null> => {
    return getCookieToken()
  }

  const refreshUser = async () => {
    const token = getCookieToken()
    if (token) {
      await fetchUserDataWithToken(token)
    }
  }

  return (
    <AuthContext.Provider value={{ user, dbUser, org, loading, logout, getToken, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
