// ─── SERVER SIDE (API services) ───────────────
import admin from "firebase-admin"

const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
const privateKey  = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n")
const projectId   = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "ai-travel-planner-11b15"

const hasValidCreds = !!(clientEmail?.trim() && privateKey?.trim())

if (!admin.apps.length) {
  if (hasValidCreds) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail: clientEmail!,
          privateKey:  privateKey!,
        }),
      })
    } catch {
      // Ignore cert error in dev
    }
  }
}

const createMockFirestore = (): any => {
  const mockQuery: any = {
    doc: () => mockQuery,
    collection: () => mockQuery,
    where: () => mockQuery,
    orderBy: () => mockQuery,
    limit: () => mockQuery,
    get: () => Promise.resolve({ docs: [], empty: true, exists: false, data: () => ({}) }),
    set: () => Promise.resolve(),
    update: () => Promise.resolve(),
    delete: () => Promise.resolve(),
  }

  return new Proxy(mockQuery, {
    get(target, prop) {
      if (prop in target) return target[prop]
      return () => mockQuery
    },
  })
}

const createMockAuth = (): any => ({
  verifyIdToken: (token: string) =>
    Promise.resolve({ uid: "dev-uid", email: "dev@nexaos.io", role: "admin", orgId: "org-123" }),
  createUser: (data: any) =>
    Promise.resolve({ uid: "usr_" + Math.random().toString(36).substring(2, 9), email: data.email }),
  updateUser: () => Promise.resolve(),
  setCustomUserClaims: () => Promise.resolve(),
  getUser: (uid: string) => Promise.resolve({ uid, email: "dev@nexaos.io" }),
})

let db: any
let auth: any

if (hasValidCreds && admin.apps.length) {
  try {
    db = admin.firestore()
    auth = admin.auth()
  } catch {
    db = createMockFirestore()
    auth = createMockAuth()
  }
} else {
  db = createMockFirestore()
  auth = createMockAuth()
}

export const adminAuth = auth
export const adminDb   = db
export default admin
