import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL EMPLOYEES ─────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("employees")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const employees = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: employees })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET SINGLE EMPLOYEE ───────────────────
router.get("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const doc = await adminDb.collection("employees").doc(req.params.id).get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Employee not found" })
      return
    }
    res.json({ success: true, data: { id: doc.id, ...doc.data() } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE EMPLOYEE ───────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      department,
      position,
      salary,
      joinDate,
      employeeId,
    } = req.body

    if (!firstName || !email || !position) {
      res.status(400).json({
        success: false,
        error: "firstName, email and position are required",
      })
      return
    }

    const ref      = adminDb.collection("employees").doc()
    const employee = {
      id:         ref.id,
      employeeId: employeeId || `EMP-${Date.now()}`,
      firstName,
      lastName:   lastName   || "",
      email,
      phone:      phone      || "",
      department: department || "general",
      position,
      salary:     Number(salary) || 0,
      joinDate:   joinDate   || new Date().toISOString().split("T")[0],
      status:     "active",
      orgId:      req.user!.orgId,
      createdBy:  req.user!.uid,
      createdAt:  new Date().toISOString(),
      updatedAt:  new Date().toISOString(),
    }

    await ref.set(employee)
    res.status(201).json({ success: true, data: employee })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE EMPLOYEE ───────────────────────
router.put("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const ref = adminDb.collection("employees").doc(req.params.id)
    const doc = await ref.get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Employee not found" })
      return
    }
    await ref.update({ ...req.body, updatedAt: new Date().toISOString() })
    res.json({ success: true, message: "Employee updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE EMPLOYEE ───────────────────────
router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("employees").doc(req.params.id).delete()
    res.json({ success: true, message: "Employee deleted" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router