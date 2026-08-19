import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ATTENDANCE ────────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId, date } = req.query
    let query: any = adminDb
      .collection("attendance")
      .where("orgId", "==", req.user!.orgId)

    if (employeeId) {
      query = query.where("employeeId", "==", employeeId)
    }
    if (date) {
      query = query.where("date", "==", date)
    }

    const snapshot   = await query.orderBy("createdAt", "desc").get()
    const attendance = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: attendance })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CHECK IN ──────────────────────────────
router.post("/checkin", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId, employeeName } = req.body
    const today = new Date().toISOString().split("T")[0]
    const now   = new Date().toISOString()

    // Check if already checked in today
    const existing = await adminDb
      .collection("attendance")
      .where("employeeId", "==", employeeId)
      .where("date", "==", today)
      .get()

    if (!existing.empty) {
      res.status(400).json({
        success: false,
        error: "Already checked in today",
      })
      return
    }

    const ref        = adminDb.collection("attendance").doc()
    const attendance = {
      id:           ref.id,
      employeeId,
      employeeName: employeeName || "",
      date:         today,
      checkIn:      now,
      checkOut:     null,
      status:       "present",
      hoursWorked:  0,
      orgId:        req.user!.orgId,
      createdAt:    now,
      updatedAt:    now,
    }

    await ref.set(attendance)
    res.status(201).json({ success: true, data: attendance })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CHECK OUT ─────────────────────────────
router.put("/checkout/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const ref = adminDb.collection("attendance").doc(req.params.id)
    const doc = await ref.get()

    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Attendance not found" })
      return
    }

    const data     = doc.data()!
    const checkIn  = new Date(data.checkIn)
    const checkOut = new Date()
    const hours    = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60)

    await ref.update({
      checkOut:    checkOut.toISOString(),
      hoursWorked: Math.round(hours * 100) / 100,
      updatedAt:   checkOut.toISOString(),
    })

    res.json({ success: true, message: "Checked out successfully" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router