// import { executeAINode }        from "./ai.executor"
// import { executeGmailSend }     from "./gmail.executor"
// import { executeHTTPRequest }   from "./http.executor"
// import { executeSlackPost }     from "./slack.executor"
// import { executeTeamsMessage }  from "./teams.executor"
// import { executeGoogleSheets }  from "./sheets.executor"
// import { executeGoogleCalendar} from "./calendar.executor"
// import { executeYouTubeUpload } from "./youtube.executor"
// import { executeLogicNode }     from "./logic.executor"
// import { executeNexaOSNode }    from "./nexaos.executor"

// // ─── MASTER NODE EXECUTOR ──────────────────
// export const executeNode = async (
//   nodeData:  any,
//   context:   Record<string, any>,
//   authToken?: string
// ): Promise<{
//   result:  Record<string, any>
//   branch?: string
// }> => {

//   const nodeType = nodeData.nodeType as string

//   // ─── AI NODES ─────────────────────────────
//   if ([
//     "ai_text", "ai_classify", "ai_extract",
//     "ai_summarize", "ai_translate", "ai_sentiment",
//   ].includes(nodeType)) {
//     const result = await executeAINode(nodeData, context)
//     return { result }
//   }

//   // ─── LOGIC NODES ──────────────────────────
//   if (["if_condition", "wait", "loop", "switch"].includes(nodeType)) {
//     return executeLogicNode(nodeData, context)
//   }

//   // ─── GOOGLE NODES ─────────────────────────
//   if (nodeType === "gmail_send") {
//     const result = await executeGmailSend(nodeData, context)
//     return { result }
//   }

//   if (nodeType === "google_sheets") {
//     const result = await executeGoogleSheets(nodeData, context)
//     return { result }
//   }

//   if (nodeType === "google_calendar") {
//     const result = await executeGoogleCalendar(nodeData, context)
//     return { result }
//   }

//   if (nodeType === "youtube_upload") {
//     const result = await executeYouTubeUpload(nodeData, context)
//     return { result }
//   }

//   // ─── MICROSOFT NODES ──────────────────────
//   if (nodeType === "teams_message") {
//     const result = await executeTeamsMessage(nodeData, context)
//     return { result }
//   }

//   if (nodeType === "outlook_send") {
//     // Outlook uses same SMTP as Gmail for now
//     const result = await executeGmailSend(nodeData, context)
//     return { result }
//   }

//   // ─── COMMUNICATION NODES ──────────────────
//   if (nodeType === "slack_post") {
//     const result = await executeSlackPost(nodeData, context)
//     return { result }
//   }

//   if (nodeType === "http_request" || nodeType === "webhook") {
//     const result = await executeHTTPRequest(nodeData, context)
//     return { result }
//   }

//   // ─── NEXAOS NODES ─────────────────────────
//   if ([
//     "create_contact", "create_order",
//     "create_ticket", "create_invoice",
//   ].includes(nodeType)) {
//     const result = await executeNexaOSNode(nodeData, context, authToken)
//     return { result }
//   }

//   // ─── NOTIFICATION (log only) ──────────────
//   if (nodeType === "notification") {
//     const message = nodeData.message || "Workflow step executed"
//     console.log(`📢 ${message}`)
//     return {
//       result: {
//         notification_sent: true,
//         notification_msg:  message,
//         _lastNode:         nodeData.label,
//       },
//     }
//   }

//   // ─── UNKNOWN ──────────────────────────────
//   console.warn(`⚠️ Unknown node type: ${nodeType} — skipping`)
//   return {
//     result: {
//       skipped:   true,
//       node_type: nodeType,
//       _lastNode: nodeData.label,
//     },
//   }
// }
import { executeAINode }         from "./ai.executor"
import { executeGmailSend }      from "./gmail.executor"
import { executeHTTPRequest }    from "./http.executor"
import { executeTeamsMessage }   from "./teams.executor"
import { executeGoogleSheets }   from "./sheets.executor"
import { executeGoogleCalendar } from "./calendar.executor"
import { executeYouTubeUpload }  from "./youtube.executor"
import { executeLogicNode }      from "./logic.executor"
import { executeNexaOSNode }     from "./nexaos.executor"
import { executeTelegramSend }   from "./telegram.executor"
import { executeDiscordPost }    from "./discord.executor"

// ─── Variable resolver helper ──────────────
function resolveVar(template: string, context: Record<string, any>): string {
  return template.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
    const keys  = key.trim().split(".")
    let   value: any = context
    for (const k of keys) value = value?.[k]
    return value !== undefined ? String(value) : `{{${key}}}`
  })
}

// ─── MASTER NODE EXECUTOR ──────────────────
export const executeNode = async (
  nodeData:   any,
  context:    Record<string, any>,
  authToken?: string
): Promise<{ result: Record<string, any>; branch?: string }> => {

  const nodeType = nodeData.nodeType as string
  console.log(`   🔧 executeNode: ${nodeType}`)

  // ─── AI ─────────────────────────────────
  if ([
    "ai_text", "ai_classify", "ai_extract",
    "ai_summarize", "ai_translate", "ai_sentiment",
  ].includes(nodeType)) {
    return { result: await executeAINode(nodeData, context) }
  }

  // ─── LOGIC ──────────────────────────────
  if (["if_condition", "wait", "loop", "switch"].includes(nodeType)) {
    return executeLogicNode(nodeData, context)
  }

  // ─── GOOGLE ─────────────────────────────
  if (nodeType === "gmail_send") {
    return { result: await executeGmailSend(nodeData, context) }
  }
  if (nodeType === "google_sheets") {
    return { result: await executeGoogleSheets(nodeData, context) }
  }
  if (nodeType === "google_calendar") {
    return { result: await executeGoogleCalendar(nodeData, context) }
  }
  if (nodeType === "youtube_upload") {
    return { result: await executeYouTubeUpload(nodeData, context) }
  }

  // ─── COMMUNICATION ──────────────────────
  if (nodeType === "telegram_send") {
    return { result: await executeTelegramSend(nodeData, context) }
  }
  if (nodeType === "discord_post") {
    return { result: await executeDiscordPost(nodeData, context) }
  }
  if (nodeType === "teams_message") {
    return { result: await executeTeamsMessage(nodeData, context) }
  }
  if (nodeType === "http_request") {
    return { result: await executeHTTPRequest(nodeData, context) }
  }

  // ─── NEXAOS INTERNAL ────────────────────
  if ([
    "create_contact", "create_order",
    "create_ticket",  "create_invoice",
  ].includes(nodeType)) {
    return { result: await executeNexaOSNode(nodeData, context, authToken) }
  }

  // ─── NOTIFICATION ───────────────────────
  if (nodeType === "notification") {
    const msg = resolveVar(nodeData.message || "", context)
    console.log(`📢 Notification: ${msg}`)
    return {
      result: {
        notification_sent: true,
        notification_msg:  msg,
        _lastNode:         nodeData.label,
      },
    }
  }

  // ─── UNKNOWN ────────────────────────────
  console.warn(`⚠️ Unknown node type: ${nodeType} — skipping`)
  return {
    result: {
      skipped:   true,
      node_type: nodeType,
      _lastNode: nodeData.label,
    },
  }
}