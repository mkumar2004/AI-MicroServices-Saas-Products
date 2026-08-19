import { Router, Response } from "express"
import { adminDb } from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL DEALS ─────────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("deals")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const deals = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: deals })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE DEAL ───────────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { title, value, contactId, stage, expectedClose } = req.body

    if (!title) {
      res.status(400).json({ success: false, error: "title is required" })
      return
    }

    const ref = adminDb.collection("deals").doc()
    const deal = {
      id:            ref.id,
      title,
      value:         Number(value) || 0,
      contactId:     contactId     || "",
      stage:         stage         || "lead",
      expectedClose: expectedClose || "",
      orgId:         req.user!.orgId,
      createdBy:     req.user!.uid,
      createdAt:     new Date().toISOString(),
      updatedAt:     new Date().toISOString(),
    }

    await ref.set(deal)
    res.status(201).json({ success: true, data: deal })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE DEAL STAGE ─────────────────────
router.put("/:id/stage", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { stage } = req.body
    await adminDb.collection("deals").doc(req.params.id).update({
      stage,
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true, message: "Deal stage updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE DEAL ───────────────────────────
router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("deals").doc(req.params.id).delete()
    res.json({ success: true, message: "Deal deleted" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router