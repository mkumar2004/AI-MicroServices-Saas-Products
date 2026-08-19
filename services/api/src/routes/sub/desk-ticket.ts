import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL TICKETS ───────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const status   = req.query.status as string
    let   query: any = adminDb
      .collection("tickets")
      .where("orgId", "==", req.user!.orgId)

    if (status) {
      query = query.where("status", "==", status)
    }

    const snapshot = await query.orderBy("createdAt", "desc").get()
    const tickets  = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: tickets })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET SINGLE TICKET ─────────────────────
router.get("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const doc = await adminDb.collection("tickets").doc(req.params.id).get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Ticket not found" })
      return
    }

    // Get replies
    const repliesSnap = await adminDb
      .collection("ticket_replies")
      .where("ticketId", "==", req.params.id)
      .orderBy("createdAt", "asc")
      .get()

    const replies = repliesSnap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }))

    res.json({
      success: true,
      data: { id: doc.id, ...doc.data(), replies },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE TICKET ─────────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      description,
      priority,
      category,
      customerName,
      customerEmail,
    } = req.body

    if (!title || !description) {
      res.status(400).json({
        success: false,
        error: "title and description are required",
      })
      return
    }

    const ref    = adminDb.collection("tickets").doc()
    const ticket = {
      id:            ref.id,
      ticketNumber:  `TKT-${Date.now()}`,
      title,
      description,
      priority:      priority      || "medium",
      category:      category      || "general",
      customerName:  customerName  || "",
      customerEmail: customerEmail || "",
      status:        "open",
      assignedTo:    "",
      orgId:         req.user!.orgId,
      createdBy:     req.user!.uid,
      createdAt:     new Date().toISOString(),
      updatedAt:     new Date().toISOString(),
    }

    await ref.set(ticket)
    res.status(201).json({ success: true, data: ticket })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE TICKET STATUS ──────────────────
router.put("/:id/status", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body
    await adminDb.collection("tickets").doc(req.params.id).update({
      status,
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true, message: "Ticket status updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── ASSIGN TICKET ─────────────────────────
router.put("/:id/assign", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { assignedTo } = req.body
    await adminDb.collection("tickets").doc(req.params.id).update({
      assignedTo,
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true, message: "Ticket assigned" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── ADD REPLY ─────────────────────────────
router.post("/:id/reply", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { message, isInternal } = req.body

    if (!message) {
      res.status(400).json({ success: false, error: "message is required" })
      return
    }

    const ref   = adminDb.collection("ticket_replies").doc()
    const reply = {
      id:         ref.id,
      ticketId:   req.params.id,
      message,
      isInternal: isInternal || false,
      authorId:   req.user!.uid,
      authorEmail: req.user!.email,
      createdAt:  new Date().toISOString(),
    }

    await ref.set(reply)

    // Update ticket updatedAt
    await adminDb.collection("tickets").doc(req.params.id).update({
      updatedAt: new Date().toISOString(),
    })

    res.status(201).json({ success: true, data: reply })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE TICKET ─────────────────────────
router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("tickets").doc(req.params.id).delete()
    res.json({ success: true, message: "Ticket deleted" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router