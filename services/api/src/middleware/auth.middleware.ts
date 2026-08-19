import { Request, Response, NextFunction } from "express"
import { adminAuth } from "../config/firebase"

export interface AuthRequest extends Request {
  user?: {
    uid:   string
    email: string
    orgId: string
    role:  string
  }
}

// Check if Firebase Admin was initialized with real credentials
const hasFirebaseCreds = !!(
  process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
  process.env.FIREBASE_PRIVATE_KEY?.trim()
)

export const verifyToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ success: false, error: "No token provided" })
      return
    }

    const token = authHeader.split("Bearer ")[1]

    // When no Firebase service account is configured, skip server-side
    // token verification and decode the JWT payload manually (dev-only).
    if (!hasFirebaseCreds) {
      try {
        let payload: any = {}
        if (token.startsWith("mock-token-")) {
          const b64 = token.replace("mock-token-", "")
          payload = JSON.parse(Buffer.from(b64, "base64").toString("utf8"))
        } else {
          const [, payloadB64] = token.split(".")
          payload = JSON.parse(
            Buffer.from(payloadB64.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")
          )
        }
        req.user = {
          uid:   payload.user_id || payload.sub || "dev-uid",
          email: payload.email  || "dev@nexaos.io",
          orgId: payload.orgId  || "dev-org",
          role:  payload.role   || "admin",
        }
        next()
        return
      } catch {
        res.status(401).json({ success: false, error: "Invalid token format" })
        return
      }
    }

    // Production: full Firebase token verification
    const decoded = await adminAuth.verifyIdToken(token)
    req.user = {
      uid:   decoded.uid,
      email: decoded.email || "",
      orgId: decoded.orgId || "",
      role:  decoded.role  || "member",
    }
    next()
  } catch (error) {
    res.status(401).json({ success: false, error: "Invalid token" })
  }
}
