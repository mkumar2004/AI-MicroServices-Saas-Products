import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL EXPENSES ──────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("expenses")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const expenses = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: expenses })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE EXPENSE ────────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      amount,
      category,
      date,
      vendor,
      notes,
    } = req.body

    if (!title || !amount) {
      res.status(400).json({
        success: false,
        error: "title and amount are required",
      })
      return
    }

    const ref     = adminDb.collection("expenses").doc()
    const expense = {
      id:        ref.id,
      title,
      amount:    Number(amount),
      category:  category || "general",
      date:      date     || new Date().toISOString().split("T")[0],
      vendor:    vendor   || "",
      notes:     notes    || "",
      orgId:     req.user!.orgId,
      createdBy: req.user!.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await ref.set(expense)
    res.status(201).json({ success: true, data: expense })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE EXPENSE ────────────────────────
router.put("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const ref = adminDb.collection("expenses").doc(req.params.id)
    const doc = await ref.get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Expense not found" })
      return
    }
    await ref.update({ ...req.body, updatedAt: new Date().toISOString() })
    res.json({ success: true, message: "Expense updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE EXPENSE ────────────────────────
router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("expenses").doc(req.params.id).delete()
    res.json({ success: true, message: "Expense deleted" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router