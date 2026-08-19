import axios                from "axios"
import { resolveVariables } from "../resolver"
import dotenv               from "dotenv"

dotenv.config()

export const executeTelegramSend = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const message  = resolveVariables(nodeData.message  || "", context)
  const chatId   = resolveVariables(nodeData.chatId   || "", context)
  const botToken = nodeData.botToken || process.env.TELEGRAM_BOT_TOKEN

  console.log("📨 Telegram → chatId:", chatId)

  if (!botToken) {
    throw new Error(
      "Telegram: Bot token missing. " +
      "1. Open Telegram → @BotFather → /newbot " +
      "2. Add TELEGRAM_BOT_TOKEN to .env"
    )
  }

  if (!chatId) {
    throw new Error(
      "Telegram: Chat ID missing. " +
      "Send a message to your bot then open: " +
      `https://api.telegram.org/bot${botToken}/getUpdates`
    )
  }

  if (!message) {
    throw new Error("Telegram: Message is empty")
  }

  const res = await axios.post(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      chat_id:    chatId,
      text:       message,
      parse_mode: "HTML",
    }
  )

  if (!res.data.ok) {
    throw new Error(`Telegram API error: ${res.data.description}`)
  }

  console.log("✅ Telegram sent! Message ID:", res.data.result?.message_id)

  return {
    telegram_sent:       true,
    telegram_message_id: res.data.result?.message_id,
    telegram_chat_id:    chatId,
    _lastNode:           nodeData.label,
  }
}