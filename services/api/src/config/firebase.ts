import admin from "firebase-admin"
import dotenv from "dotenv"
import path from "path"
import fs from "fs"
import crypto from "crypto"

// Load environment variables from cwd or project root
dotenv.config()
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") })
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") })
dotenv.config({ path: path.resolve(process.cwd(), ".env") })

const projectId   = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "ai-travel-planner-11b15"
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
const privateKey  = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n")

const hasValidCreds = !!(clientEmail?.trim() && privateKey?.trim())

if (!admin.apps.length && hasValidCreds) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({ projectId, clientEmail: clientEmail!, privateKey: privateKey! }),
    })
    console.log("✅ Firebase Admin initialized with service account credentials")
  } catch (err) {
    console.warn("⚠️ Firebase cert initialization failed:", err)
  }
}

// ─── JSON File-Based Dev Store ─────────────────────────────────────────────
// Persists data to .devdb.json in the api service directory so data survives
// server restarts during local development without requiring any external DB.

const DB_PATH = path.resolve(__dirname, "../../.devdb.json")

const readDb = (): Record<string, Record<string, any>> => {
  try {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, "utf8"))
    }
  } catch {
    // ignore parse errors
  }
  return {}
}

const writeDb = (data: Record<string, Record<string, any>>) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8")
  } catch (err) {
    console.error("DevDB write error:", err)
  }
}

const makeDocRef = (colPath: string, docId: string) => ({
  id: docId,

  get: () => {
    const data = readDb()
    const doc = data[colPath]?.[docId]
    return Promise.resolve({
      exists: !!doc,
      id: docId,
      data: () => doc ?? null,
      ref: makeDocRef(colPath, docId),
    })
  },

  set: (payload: any) => {
    const data = readDb()
    data[colPath] = data[colPath] || {}
    data[colPath][docId] = { ...payload }
    writeDb(data)
    return Promise.resolve()
  },

  update: (payload: any) => {
    const data = readDb()
    data[colPath] = data[colPath] || {}
    data[colPath][docId] = { ...(data[colPath][docId] || {}), ...payload }
    writeDb(data)
    return Promise.resolve()
  },

  delete: () => {
    const data = readDb()
    if (data[colPath]) delete data[colPath][docId]
    writeDb(data)
    return Promise.resolve()
  },
})

const makeQuery = (colPath: string, filters: Array<[string, string, any]> = [], orderField?: string) => {
  const buildResults = () => {
    const data = readDb()
    const col = data[colPath] || {}
    let docs = Object.entries(col).map(([id, d]) => ({ id, data: () => d, ...d }))

    for (const [field, op, value] of filters) {
      docs = docs.filter((doc) => {
        const d = doc.data()
        if (op === "==") return d[field] === value
        if (op === ">=") return d[field] >= value
        if (op === "<=") return d[field] <= value
        if (op === ">")  return d[field] > value
        if (op === "<")  return d[field] < value
        return true
      })
    }

    if (orderField) {
      docs.sort((a, b) => {
        const av = a.data()[orderField]
        const bv = b.data()[orderField]
        if (av < bv) return 1
        if (av > bv) return -1
        return 0
      })
    }

    return docs
  }

  const queryObj: any = {
    where: (field: string, op: string, value: any) =>
      makeQuery(colPath, [...filters, [field, op, value]], orderField),
    orderBy: (field: string) =>
      makeQuery(colPath, filters, field),
    limit: (n: number) => {
      const q = makeQuery(colPath, filters, orderField)
      const origGet = q.get.bind(q)
      q.get = async () => {
        const snap = await origGet()
        snap.docs = snap.docs.slice(0, n)
        snap.empty = snap.docs.length === 0
        return snap
      }
      return q
    },
    get: () => {
      const docs = buildResults()
      return Promise.resolve({
        docs,
        empty: docs.length === 0,
      })
    },
  }

  return queryObj
}

const createDevFirestore = (): any => ({
  collection: (col: string) => ({
    doc: (id?: string) => {
      const docId = id || crypto.randomBytes(10).toString("hex")
      return makeDocRef(col, docId)
    },
    where: (field: string, op: string, value: any) =>
      makeQuery(col, [[field, op, value]]),
    orderBy: (field: string) =>
      makeQuery(col, [], field),
    get: () => makeQuery(col).get(),
  }),
})

const createMockAuth = (): any => ({
  verifyIdToken: (_token: string) =>
    Promise.resolve({ uid: "dev-uid", email: "dev@nexaos.io", role: "admin", orgId: "org-123" }),
  createUser: (data: any) =>
    Promise.resolve({ uid: "usr_" + crypto.randomBytes(4).toString("hex"), email: data.email }),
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
    console.warn("⚠️ Firebase Firestore init failed — falling back to dev file store")
    db = createDevFirestore()
    auth = createMockAuth()
  }
} else {
  console.log("📂 Using local dev file store (.devdb.json) for persistence")
  db = createDevFirestore()
  auth = createMockAuth()
}

export const adminDb = db
export const adminAuth = auth
export const firebaseHasCreds = hasValidCreds

export default admin
