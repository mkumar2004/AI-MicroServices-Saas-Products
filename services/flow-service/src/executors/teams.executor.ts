
import axios                from "axios"
import { resolveVariables } from "../resolver"

export const executeTeamsMessage = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const webhookUrl = resolveVariables(nodeData.webhookUrl || "", context)
  const message    = resolveVariables(nodeData.message    || "", context)
  const title      = resolveVariables(nodeData.title      || "NexaFlow Alert", context)

  if (!webhookUrl) {
    throw new Error("Teams: Incoming webhook URL is required")
  }

  // Microsoft Teams Adaptive Card format
  await axios.post(webhookUrl, {
    "@type":    "MessageCard",
    "@context": "http://schema.org/extensions",
    themeColor: "0076D7",
    summary:    title,
    sections: [{
      activityTitle:    title,
      activityText:     message,
      activitySubtitle: `Sent by NexaFlow at ${new Date().toLocaleString()}`,
    }],
  })

  return {
    teams_sent:  true,
    teams_title: title,
    _lastNode:   nodeData.label,
  }
}