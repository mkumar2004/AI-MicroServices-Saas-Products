import axios                from "axios"
import { resolveVariables } from "../resolver"

export const executeSlackPost = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const webhookUrl = nodeData.webhookUrl || process.env.SLACK_WEBHOOK_URL
  const channel    = resolveVariables(nodeData.channel || "#general", context)
  const message    = resolveVariables(nodeData.message || "", context)

  if (!webhookUrl) {
    throw new Error("Slack: webhookUrl is required. Get it from api.slack.com/apps")
  }

  if (!message) {
    throw new Error("Slack: message is required")
  }

  await axios.post(webhookUrl, {
    channel,
    text:        message,
    username:    "NexaFlow",
    icon_emoji:  ":zap:",
  })

  return {
    slack_sent:    true,
    slack_channel: channel,
    _lastNode:     nodeData.label,
  }
}