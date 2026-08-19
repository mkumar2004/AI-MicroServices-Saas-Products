import { Router, Response } from "express"
import { adminDb } from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL CONTACTS ──────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("contacts")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const contacts = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: contacts })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET SINGLE CONTACT ────────────────────
router.get("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const doc = await adminDb.collection("contacts").doc(req.params.id).get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Contact not found" })
      return
    }
    res.json({ success: true, data: { id: doc.id, ...doc.data() } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE CONTACT ────────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      company,
      position,
      status,
      notes,
    } = req.body

    if (!firstName || !email) {
      res.status(400).json({
        success: false,
        error: "firstName and email are required",
      })
      return
    }

    const ref = adminDb.collection("contacts").doc()
    const contact = {
      id:        ref.id,
      firstName,
      lastName:  lastName  || "",
      email,
      phone:     phone     || "",
      company:   company   || "",
      position:  position  || "",
      status:    status    || "lead",
      notes:     notes     || "",
      orgId:     req.user!.orgId,
      createdBy: req.user!.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await ref.set(contact)
    res.status(201).json({ success: true, data: contact })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE CONTACT ────────────────────────
router.put("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const ref = adminDb.collection("contacts").doc(req.params.id)
    const doc = await ref.get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Contact not found" })
      return
    }
    await ref.update({ ...req.body, updatedAt: new Date().toISOString() })
    res.json({ success: true, message: "Contact updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE CONTACT ────────────────────────
router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("contacts").doc(req.params.id).delete()
    res.json({ success: true, message: "Contact deleted" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router