import { Router, Response } from "express"
import { adminDb } from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL ORDERS ────────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("orders")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const orders = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: orders })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE ORDER ──────────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { items, customer, total, shippingAddress } = req.body

    if (!items || !customer || !total) {
      res.status(400).json({
        success: false,
        error: "items, customer and total are required",
      })
      return
    }

    const orderRef = adminDb.collection("orders").doc()
    const order = {
      id:              orderRef.id,
      orderNumber:     `ORD-${Date.now()}`,
      items,
      customer,
      total:           Number(total),
      shippingAddress: shippingAddress || {},
      status:          "pending",
      paymentStatus:   "unpaid",
      orgId:           req.user!.orgId,
      createdAt:       new Date().toISOString(),
      updatedAt:       new Date().toISOString(),
    }

    await orderRef.set(order)
    res.status(201).json({ success: true, data: order })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE ORDER STATUS ───────────────────
router.put("/:id/status", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body
    await adminDb.collection("orders").doc(req.params.id).update({
      status,
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true, message: "Order status updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router