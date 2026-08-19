import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL INVOICES ──────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("invoices")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const invoices = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: invoices })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET SINGLE INVOICE ────────────────────
router.get("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const doc = await adminDb.collection("invoices").doc(req.params.id).get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Invoice not found" })
      return
    }
    res.json({ success: true, data: { id: doc.id, ...doc.data() } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE INVOICE ────────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      clientName,
      clientEmail,
      items,
      taxRate,
      dueDate,
      notes,
    } = req.body

    if (!clientName || !items || items.length === 0) {
      res.status(400).json({
        success: false,
        error: "clientName and items are required",
      })
      return
    }

    // Calculate totals
    const subtotal = items.reduce(
      (sum: number, item: any) => sum + item.quantity * item.unitPrice,
      0
    )
    const tax   = (subtotal * (taxRate || 0)) / 100
    const total = subtotal + tax

    const ref     = adminDb.collection("invoices").doc()
    const invoice = {
      id:            ref.id,
      invoiceNumber: `INV-${Date.now()}`,
      clientName,
      clientEmail:   clientEmail || "",
      items,
      subtotal,
      taxRate:       taxRate || 0,
      tax,
      total,
      dueDate:       dueDate || "",
      notes:         notes   || "",
      status:        "draft",
      orgId:         req.user!.orgId,
      createdBy:     req.user!.uid,
      createdAt:     new Date().toISOString(),
      updatedAt:     new Date().toISOString(),
    }

    await ref.set(invoice)
    res.status(201).json({ success: true, data: invoice })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE INVOICE STATUS ─────────────────
router.put("/:id/status", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body
    await adminDb.collection("invoices").doc(req.params.id).update({
      status,
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true, message: "Invoice status updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE INVOICE ────────────────────────
router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("invoices").doc(req.params.id).delete()
    res.json({ success: true, message: "Invoice deleted" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router