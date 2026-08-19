import { Router, Response } from "express"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"
import axios from "axios"
import dotenv from "dotenv"

dotenv.config()

const router = Router()

// ─── GET TELEGRAM CHAT ID ──────────────────
router.get("/telegram/updates", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const token = (req.query.token as string) || process.env.TELEGRAM_BOT_TOKEN

    if (!token) {
      res.status(400).json({
        success: false,
        error:   "Bot token required",
      })
      return
    }

    const response = await axios.get(
      `https://api.telegram.org/bot${token}/getUpdates`
    )

    const updates = response.data.result || []
    const chats   = updates
      .map((u: any) => ({
        chatId:   u.message?.chat?.id,
        name:     u.message?.chat?.first_name || u.message?.chat?.title,
        type:     u.message?.chat?.type,
        username: u.message?.chat?.username,
      }))
      .filter((c: any) => c.chatId)

    res.json({ success: true, data: chats })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── TEST DISCORD WEBHOOK ──────────────────
router.post("/discord/test", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { webhookUrl } = req.body

    if (!webhookUrl) {
      res.status(400).json({ success: false, error: "webhookUrl required" })
      return
    }

    await axios.post(webhookUrl, {
      content:  "✅ NexaFlow connected successfully!",
      username: "NexaFlow",
    })

    res.json({ success: true, message: "Test message sent to Discord!" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router