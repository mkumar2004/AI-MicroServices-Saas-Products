import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL PAYROLL ───────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("payroll")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const payroll = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: payroll })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GENERATE PAYROLL ──────────────────────
router.post("/generate", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { month, year } = req.body

    if (!month || !year) {
      res.status(400).json({
        success: false,
        error: "month and year are required",
      })
      return
    }

    // Get all active employees
    const empSnap = await adminDb
      .collection("employees")
      .where("orgId",  "==", req.user!.orgId)
      .where("status", "==", "active")
      .get()

    const payslips = []

    for (const emp of empSnap.docs) {
      const employee = emp.data()

      // Basic salary calculations
      const basicSalary   = employee.salary || 0
      const hra           = basicSalary * 0.40   // 40% HRA
      const allowances    = basicSalary * 0.10   // 10% allowances
      const grossSalary   = basicSalary + hra + allowances
      const pf            = basicSalary * 0.12   // 12% PF
      const tax           = grossSalary * 0.10   // 10% tax
      const totalDeductions = pf + tax
      const netSalary     = grossSalary - totalDeductions

      const ref     = adminDb.collection("payroll").doc()
      const payslip = {
        id:             ref.id,
        employeeId:     emp.id,
        employeeName:   `${employee.firstName} ${employee.lastName}`,
        employeeEmail:  employee.email,
        department:     employee.department,
        position:       employee.position,
        month,
        year,
        basicSalary,
        hra,
        allowances,
        grossSalary,
        pf,
        tax,
        totalDeductions,
        netSalary,
        status:         "generated",
        orgId:          req.user!.orgId,
        createdBy:      req.user!.uid,
        createdAt:      new Date().toISOString(),
      }

      await ref.set(payslip)
      payslips.push(payslip)
    }

    res.status(201).json({
      success: true,
      message: `Generated ${payslips.length} payslips`,
      data:    payslips,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── MARK AS PAID ──────────────────────────
router.put("/:id/pay", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("payroll").doc(req.params.id).update({
      status:    "paid",
      paidAt:    new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true, message: "Marked as paid" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router