import { Router, Request, Response } from "express"
import { getAuthUrl, saveTokens, createOAuthClient } from "../../flow/google/oauth"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"
import { google }  from "googleapis"
import { getAuthenticatedClient } from "../../flow/google/oauth"

const router = Router()

// ─── GET AUTH URL ──────────────────────────
// GET /api/flow/google/auth
router.get("/auth", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId   = req.user!.orgId || "default"
    const authUrl = getAuthUrl(orgId)
    console.log("🔗 Google auth URL generated for org:", orgId)
    res.json({ success: true, data: { url: authUrl } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── OAUTH CALLBACK ────────────────────────
// GET /api/flow/google/callback
router.get("/callback", async (req: Request, res: Response) => {
  try {
    const code  = req.query.code  as string
    const orgId = req.query.state as string

    if (!code) {
      res.status(400).send("No code provided")
      return
    }

    console.log("📥 Google callback received for org:", orgId)

    const oauth2Client = createOAuthClient()
    const { tokens }   = await oauth2Client.getToken(code)

    await saveTokens(orgId || "default", tokens)

    // Redirect back to frontend with success
    res.redirect(
      `${process.env.FRONTEND_URL}/dashboard/flow/settings?google=connected`
    )
  } catch (error: any) {
    console.error("❌ Google callback error:", error.message)
    res.redirect(
      `${process.env.FRONTEND_URL}/dashboard/flow/settings?google=error&msg=${error.message}`
    )
  }
})

// ─── CHECK CONNECTION STATUS ───────────────
// GET /api/flow/google/status
router.get("/status", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { adminDb } = await import("../../config/firebase")
    const orgId = req.user!.orgId || "default"

    const doc = await adminDb
      .collection("google_tokens")
      .doc(orgId)
      .get()

    res.json({
      success:   true,
      connected: doc.exists,
      orgId,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DISCONNECT ────────────────────────────
router.delete("/disconnect", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { adminDb } = await import("../../config/firebase")
    const orgId = req.user!.orgId || "default"

    await adminDb.collection("google_tokens").doc(orgId).delete()
    res.json({ success: true, message: "Google disconnected" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})



// ─── LIST USER'S SHEETS ────────────────────
router.get("/sheets", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId  = req.user!.orgId || "default"
    const auth   = await getAuthenticatedClient(orgId)
    const drive  = google.drive({ version: "v3", auth })

    const res2 = await drive.files.list({
      q:        "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
      fields:   "files(id, name, modifiedTime)",
      orderBy:  "modifiedTime desc",
      pageSize: 20,
    })

    const sheets = res2.data.files || []
    console.log("📊 Found sheets:", sheets.length)
    res.json({ success: true, data: sheets })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── LIST USER'S CALENDARS ─────────────────
router.get("/calendars", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId    = req.user!.orgId || "default"
    const auth     = await getAuthenticatedClient(orgId)
    const calendar = google.calendar({ version: "v3", auth })

    const res2 = await calendar.calendarList.list()
    const cals  = res2.data.items || []
    res.json({ success: true, data: cals.map((c) => ({ id: c.id, name: c.summary })) })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── LIST USER'S GMAIL LABELS ──────────────
router.get("/gmail/labels", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId = req.user!.orgId || "default"
    const auth  = await getAuthenticatedClient(orgId)
    const gmail = google.gmail({ version: "v1", auth })

    const res2   = await gmail.users.labels.list({ userId: "me" })
    const labels = res2.data.labels || []
    res.json({ success: true, data: labels })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE NEW SHEET AUTOMATICALLY ────────
router.post("/sheets/create", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId  = req.user!.orgId || "default"
    const auth   = await getAuthenticatedClient(orgId)
    const sheets = google.sheets({ version: "v4", auth })
    const title  = req.body.title || "NexaFlow Logs"

    const res2 = await sheets.spreadsheets.create({
      requestBody: {
        properties:   { title },
        sheets: [{
          properties: {
            title:     "Sheet1",
            gridProperties: { rowCount: 1000, columnCount: 26 },
          },
        }],
      },
    })

    console.log("✅ Sheet created:", res2.data.spreadsheetId)
    res.json({
      success: true,
      data: {
        id:   res2.data.spreadsheetId,
        name: title,
        url:  res2.data.spreadsheetUrl,
      },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router