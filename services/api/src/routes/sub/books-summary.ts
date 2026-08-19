import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET FINANCIAL SUMMARY ─────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId = req.user!.orgId

    // Get all invoices
    const invoiceSnap = await adminDb
      .collection("invoices")
      .where("orgId", "==", orgId)
      .get()

    const invoices = invoiceSnap.docs.map((d) => d.data())

    // Get all expenses
    const expenseSnap = await adminDb
      .collection("expenses")
      .where("orgId", "==", orgId)
      .get()

    const expenses = expenseSnap.docs.map((d) => d.data())

    // Calculate totals
    const totalRevenue = invoices
      .filter((i) => i.status === "paid")
      .reduce((sum, i) => sum + i.total, 0)

    const totalPending = invoices
      .filter((i) => i.status === "sent")
      .reduce((sum, i) => sum + i.total, 0)

    const totalExpenses = expenses
      .reduce((sum, e) => sum + e.amount, 0)

    const netProfit = totalRevenue - totalExpenses

    res.json({
      success: true,
      data: {
        totalRevenue,
        totalPending,
        totalExpenses,
        netProfit,
        totalInvoices: invoices.length,
        paidInvoices:  invoices.filter((i) => i.status === "paid").length,
        draftInvoices: invoices.filter((i) => i.status === "draft").length,
        totalExpenseCount: expenses.length,
      },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router