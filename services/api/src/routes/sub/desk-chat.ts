import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET CHAT SESSIONS ─────────────────────
router.get("/sessions", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("chat_sessions")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const sessions = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: sessions })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET CHAT MESSAGES ─────────────────────
router.get("/sessions/:id/messages", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("chat_messages")
      .where("sessionId", "==", req.params.id)
      .orderBy("createdAt", "asc")
      .get()

    const messages = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: messages })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router