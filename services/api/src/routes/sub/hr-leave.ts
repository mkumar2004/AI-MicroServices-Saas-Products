import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL LEAVES ────────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("leaves")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const leaves = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: leaves })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── APPLY FOR LEAVE ───────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      employeeId,
      employeeName,
      leaveType,
      startDate,
      endDate,
      reason,
    } = req.body

    if (!employeeId || !startDate || !endDate || !reason) {
      res.status(400).json({
        success: false,
        error: "employeeId, startDate, endDate and reason are required",
      })
      return
    }

    // Calculate days
    const start = new Date(startDate)
    const end   = new Date(endDate)
    const days  = Math.ceil(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1

    const ref   = adminDb.collection("leaves").doc()
    const leave = {
      id:           ref.id,
      employeeId,
      employeeName: employeeName || "",
      leaveType:    leaveType    || "casual",
      startDate,
      endDate,
      days,
      reason,
      status:       "pending",
      orgId:        req.user!.orgId,
      createdBy:    req.user!.uid,
      createdAt:    new Date().toISOString(),
      updatedAt:    new Date().toISOString(),
    }

    await ref.set(leave)
    res.status(201).json({ success: true, data: leave })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE LEAVE STATUS ───────────────────
router.put("/:id/status", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body
    await adminDb.collection("leaves").doc(req.params.id).update({
      status,
      approvedBy: req.user!.uid,
      updatedAt:  new Date().toISOString(),
    })
    res.json({ success: true, message: `Leave ${status}` })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router