import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"
import { groq, MODEL, getSystemPrompt } from "../../utils/groq"

const router = Router()

// ─── CHAT ──────────────────────────────────
router.post("/chat", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { message, product, history } = req.body

    if (!message) {
      res.status(400).json({ success: false, error: "message is required" })
      return
    }

    // Get org data only if orgId exists
    let orgData: any = {}
    if (req.user!.orgId) {
      try {
        const orgDoc = await adminDb
          .collection("organizations")
          .doc(req.user!.orgId)
          .get()
        orgData = orgDoc.data() || {}
      } catch {
        // ignore
      }
    }

    const messages: any[] = [
      {
        role:    "system",
        content: getSystemPrompt(product || "dashboard", orgData),
      },
      ...(history || []),
      { role: "user", content: message },
    ]

    const completion = await groq.chat.completions.create({
      model:       MODEL,
      messages,
      max_tokens:  1024,
      temperature: 0.7,
    })

    const reply = completion.choices[0]?.message?.content || ""

    // Save only if orgId exists
    let messageId = ""
    if (req.user!.orgId) {
      try {
        const chatRef = adminDb.collection("ai_chats").doc()
        await chatRef.set({
          id:        chatRef.id,
          userId:    req.user!.uid,
          orgId:     req.user!.orgId,
          product:   product || "dashboard",
          message,
          reply,
          createdAt: new Date().toISOString(),
        })
        messageId = chatRef.id
      } catch {
        // ignore
      }
    }

    res.json({
      success: true,
      data: { reply, messageId },
    })
  } catch (error: any) {
    console.error("AI chat error:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})


// ─── STREAM CHAT ───────────────────────────
router.post("/stream", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { message, product, history } = req.body

    if (!message) {
      res.status(400).json({ success: false, error: "message is required" })
      return
    }

    // SSE Headers for streaming
    res.setHeader("Content-Type",  "text/event-stream")
    res.setHeader("Cache-Control", "no-cache")
    res.setHeader("Connection",    "keep-alive")

    // Get org data only if orgId exists
    let orgData: any = {}
    if (req.user!.orgId) {
      try {
        const orgDoc = await adminDb
          .collection("organizations")
          .doc(req.user!.orgId)
          .get()
        orgData = orgDoc.data() || {}
      } catch {
        // ignore org fetch error
      }
    }

    const messages: any[] = [
      {
        role:    "system",
        content: getSystemPrompt(product || "dashboard", orgData),
      },
      ...(history || []),
      { role: "user", content: message },
    ]

    // Stream from Groq
    const stream = await groq.chat.completions.create({
      model:       MODEL,
      messages,
      max_tokens:  1024,
      temperature: 0.7,
      stream:      true,
    })

    let fullReply = ""

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || ""
      if (text) {
        fullReply += text
        res.write(`data: ${JSON.stringify({ text })}\n\n`)
      }
    }

    // Save to Firestore only if orgId exists
    if (req.user!.orgId) {
      try {
        const chatRef = adminDb.collection("ai_chats").doc()
        await chatRef.set({
          id:        chatRef.id,
          userId:    req.user!.uid,
          orgId:     req.user!.orgId,
          product:   product || "dashboard",
          message,
          reply:     fullReply,
          createdAt: new Date().toISOString(),
        })
        res.write(`data: ${JSON.stringify({ done: true, messageId: chatRef.id })}\n\n`)
      } catch {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`)
      }
    } else {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`)
    }

    res.end()
  } catch (error: any) {
    console.error("AI stream error:", error)
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`)
    res.end()
  }
})
// ─── GET CHAT HISTORY ──────────────────────
// GET /api/ai/history
router.get("/history", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const product  = req.query.product as string
    let   query: any = adminDb
      .collection("ai_chats")
      .where("orgId",  "==", req.user!.orgId)
      .where("userId", "==", req.user!.uid)

    if (product) {
      query = query.where("product", "==", product)
    }

    const snapshot = await query.orderBy("createdAt", "desc").limit(50).get()
    const history  = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: history })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── AI GENERATE ───────────────────────────
// POST /api/ai/generate
// For specific generation tasks like product descriptions
router.post("/generate", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { type, context } = req.body

    const prompts: Record<string, string> = {
      product_description: `Write a compelling product description for: ${context}. Keep it under 100 words, professional and engaging.`,
      invoice_notes:       `Write professional invoice payment terms and notes for: ${context}`,
      email_reply:         `Write a professional email reply for: ${context}`,
      job_description:     `Write a job description for: ${context}`,
      leave_policy:        `Write a company leave policy for: ${context}`,
    }

    const prompt = prompts[type] || context

    const completion = await groq.chat.completions.create({
      model:       MODEL,
      messages:    [{ role: "user", content: prompt }],
      max_tokens:  512,
      temperature: 0.8,
    })

    const result = completion.choices[0]?.message?.content || ""

    res.json({ success: true, data: { result } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router