import { Router, Request, Response } from "express"
import { adminAuth, adminDb, firebaseHasCreds } from "../../config/firebase"
import { verifyToken, AuthRequest } from "../../middleware/auth.middleware"

const router = Router()

// ─── REGISTER ──────────────────────────────
// POST /api/auth/register
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { email, password, name, orgName } = req.body

    // Validate input
    if (!email || !password || !name || !orgName) {
      res.status(400).json({
        success: false,
        error: "email, password, name, orgName are required"
      })
      return
    }

    if (!firebaseHasCreds) {
      const mockUid = "usr_" + Math.random().toString(36).substring(2, 9)
      const mockOrgId = "org_" + Math.random().toString(36).substring(2, 9)
      res.status(201).json({
        success: true,
        message: "Account created successfully",
        data: {
          uid:   mockUid,
          email,
          orgId: mockOrgId,
        }
      })
      return
    }

    // Create Firebase Auth user
    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: name,
    })

    // Create organization in Firestore
    const orgSlug = orgName.toLowerCase().replace(/\s+/g, "-")
    const orgRef  = adminDb.collection("organizations").doc()

    await orgRef.set({
      id:        orgRef.id,
      name:      orgName,
      slug:      orgSlug,
      plan:      "free",
      ownerId:   userRecord.uid,
      createdAt: new Date().toISOString(),
    })

    // Create user in Firestore
    await adminDb.collection("users").doc(userRecord.uid).set({
      id:            userRecord.uid,
      email,
      name,
      role:          "admin",
      orgId:         orgRef.id,
      emailVerified: false,
      createdAt:     new Date().toISOString(),
    })

    // Set custom claims (orgId + role in JWT)
    await adminAuth.setCustomUserClaims(userRecord.uid, {
      orgId: orgRef.id,
      role:  "admin",
    })

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        uid:   userRecord.uid,
        email: userRecord.email,
        orgId: orgRef.id,
      }
    })
  } catch (error: any) {
    console.error("Register error:", error)
    res.status(400).json({
      success: false,
      error: error.message || "Registration failed"
    })
  }
})

// ─── GET CURRENT USER ──────────────────────
// GET /api/auth/me
router.get("/me", verifyToken, async (req: AuthRequest, res: Response) => {
  if (!firebaseHasCreds) {
    return res.json({
      success: true,
      data: {
        user: {
          id: req.user!.uid,
          email: req.user!.email,
          name: "Dev User",
          role: req.user!.role || "admin",
          orgId: req.user!.orgId || "",
        },
        org: req.user!.orgId ? { id: req.user!.orgId, name: "Dev Org", plan: "free" } : null,
      },
    })
  }

  try {
    const userDoc = await adminDb
      .collection("users")
      .doc(req.user!.uid)
      .get()

    if (!userDoc.exists) {
      res.status(404).json({ success: false, error: "User not found" })
      return
    }

    const orgDoc = await adminDb
      .collection("organizations")
      .doc(req.user!.orgId)
      .get()

    res.json({
      success: true,
      data: {
        user: userDoc.data(),
        org:  orgDoc.data(),
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE PROFILE ────────────────────────
// PUT /api/auth/profile
router.put("/profile", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { name, avatar } = req.body

    if (!firebaseHasCreds) {
      res.json({ success: true, message: "Profile updated" })
      return
    }

    await adminDb.collection("users").doc(req.user!.uid).update({
      name,
      avatar,
      updatedAt: new Date().toISOString(),
    })

    await adminAuth.updateUser(req.user!.uid, { displayName: name })

    res.json({ success: true, message: "Profile updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── HEALTH CHECK ──────────────────────────
router.get("/health", (_req, res) => {
  res.json({ success: true, service: "auth", status: "ok" })
})

export default router
