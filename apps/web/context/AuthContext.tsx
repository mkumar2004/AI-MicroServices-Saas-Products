"use client"
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode
} from "react"
import {
  User,
  onAuthStateChanged,
  signOut
} from "firebase/auth"
import { auth } from "@/lib/firebase"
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

interface AuthContextType {
  user:        User | null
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

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user,      setUser]     = useState<User | null>(null)
  const [dbUser,    setDbUser]   = useState<DbUser | null>(null)
  const [org,       setOrg]      = useState<Org | null>(null)
  const [loading,   setLoading]  = useState(true)
  const router = useRouter()

  const fetchUserData = async (firebaseUser: User) => {
    try {
      const token = await firebaseUser.getIdToken()
      const res = await fetch(apiUrl("/api/auth/me"), {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      if (res.ok) {
        const result = await res.json()
        if (result.success) {
          setDbUser(result.data.user)
          setOrg(result.data.org)
        } else {
          setDbUser(null)
          setOrg(null)
        }
      } else {
        setDbUser(null)
        setOrg(null)
      }
    } catch (error) {
      console.error("Error fetching db user details:", error)
      setDbUser(null)
      setOrg(null)
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      if (firebaseUser) {
        try {
          const token = await firebaseUser.getIdToken()
          document.cookie = `token=${token}; path=/; max-age=3600; SameSite=Lax;`
          await fetchUserData(firebaseUser)
        } catch (error) {
          console.error("Error setting auth cookie or fetching user data:", error)
        }
      } else {
        document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax;"
        setDbUser(null)
        setOrg(null)
      }
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const logout = async () => {
    await signOut(auth)
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax;"
    setDbUser(null)
    setOrg(null)
    router.push("/login")
  }

  const getToken = async (): Promise<string | null> => {
    if (!user) return null
    return await user.getIdToken()
  }

  const refreshUser = async () => {
    if (user) {
      await fetchUserData(user)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        dbUser,
        org,
        loading,
        logout,
        getToken,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
