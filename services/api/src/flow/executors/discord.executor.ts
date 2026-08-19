import axios                from "axios"
import { resolveVariables } from "../resolver"

export const executeDiscordPost = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const webhookUrl = resolveVariables(nodeData.webhookUrl || "", context)
  const message    = resolveVariables(nodeData.message    || "", context)
  const title      = resolveVariables(nodeData.title      || "", context)
  const username   = nodeData.username || "NexaFlow"

  console.log("💬 Discord → sending message")

  if (!webhookUrl) {
    throw new Error(
      "Discord: Webhook URL missing. " +
      "Discord Server → Channel ⚙️ → Integrations → Webhooks → New Webhook → Copy URL"
    )
  }

  if (!message && !title) {
    throw new Error("Discord: message or title is required")
  }

  // ─── Build payload ─────────────────────────
  const payload: any = {
    username,
    avatar_url: "https://cdn.jsdelivr.net/gh/twitter/twemoji@14/assets/72x72/26a1.png",
  }

  if (title) {
    // Rich embed with title
    payload.embeds = [{
      title,
      description: message || "",
      color:       5814783, // Blue
      timestamp:   new Date().toISOString(),
      footer: {
        text: "NexaFlow Automation",
      },
    }]
  } else {
    // Simple text message
    payload.content = message
  }

  const res = await axios.post(webhookUrl, payload)

  // Discord returns 204 No Content on success
  if (res.status !== 204 && res.status !== 200) {
    throw new Error(`Discord API error: status ${res.status}`)
  }

  console.log("✅ Discord message sent!")

  return {
    discord_sent:  true,
    discord_title: title || message.slice(0, 50),
    _lastNode:     nodeData.label,
  }
}