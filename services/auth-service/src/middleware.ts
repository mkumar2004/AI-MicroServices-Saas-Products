import { Request, Response, NextFunction } from "express"
import { adminAuth } from "./firebase"

export interface AuthRequest extends Request {
  user?: {
    uid: string
    email: string
    orgId: string
    role: string
  }
}

// ─── VERIFY FIREBASE TOKEN ─────────────────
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
