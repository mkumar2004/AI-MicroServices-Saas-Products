import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"
import { transporter }      from "../../utils/mailer"

const router = Router()

// ─── GET ALL EMAILS ────────────────────────
// GET /api/mail
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const folder   = (req.query.folder as string) || "inbox"
    const snapshot = await adminDb
      .collection("emails")
      .where("orgId",  "==", req.user!.orgId)
      .where("folder", "==", folder)
      .orderBy("createdAt", "desc")
      .get()

    const emails = (snapshot.docs || []).map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: emails })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET SINGLE EMAIL ──────────────────────
// GET /api/mail/:id
router.get("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const doc = await adminDb.collection("emails").doc(req.params.id).get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Email not found" })
      return
    }

    // Mark as read
    if (!doc.data()?.read) {
      await doc.ref.update({ read: true })
    }

    res.json({ success: true, data: { id: doc.id, ...doc.data() } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── SEND EMAIL ────────────────────────────
// POST /api/mail/send
router.post("/send", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { to, subject, body, cc, bcc } = req.body

    if (!to || !subject || !body) {
      res.status(400).json({
        success: false,
        error: "to, subject and body are required",
      })
      return
    }

    // Send via nodemailer
    await transporter.sendMail({
      from:    process.env.MAIL_FROM,
      to,
      cc:      cc  || "",
      bcc:     bcc || "",
      subject,
      html:    body,
    })

    // Save to Firestore sent folder
    const ref = adminDb.collection("emails").doc()
    const email = {
      id:        ref.id,
      from:      req.user!.email,
      to,
      cc:        cc      || "",
      bcc:       bcc     || "",
      subject,
      body,
      folder:    "sent",
      read:      true,
      orgId:     req.user!.orgId,
      createdBy: req.user!.uid,
      createdAt: new Date().toISOString(),
    }

    await ref.set(email)
    res.status(201).json({ success: true, message: "Email sent", data: email })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── SAVE DRAFT ────────────────────────────
// POST /api/mail/draft
router.post("/draft", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { to, subject, body } = req.body

    const ref = adminDb.collection("emails").doc()
    const draft = {
      id:        ref.id,
      from:      req.user!.email,
      to:        to      || "",
      subject:   subject || "",
      body:      body    || "",
      folder:    "draft",
      read:      true,
      orgId:     req.user!.orgId,
      createdBy: req.user!.uid,
      createdAt: new Date().toISOString(),
    }

    await ref.set(draft)
    res.status(201).json({ success: true, data: draft })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE EMAIL ──────────────────────────
// DELETE /api/mail/:id
router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("emails").doc(req.params.id).delete()
    res.json({ success: true, message: "Email deleted" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── MOVE TO FOLDER ────────────────────────
// PUT /api/mail/:id/folder
router.put("/:id/folder", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { folder } = req.body
    await adminDb.collection("emails").doc(req.params.id).update({
      folder,
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true, message: "Email moved" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router