import { google }                 from "googleapis"
import { getAuthenticatedClient } from "../google/oauth"
import { resolveVariables }       from "../resolver"

export const executeGoogleCalendar = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const title       = resolveVariables(nodeData.title       || "Meeting", context)
  const startTime   = resolveVariables(nodeData.startTime   || "",        context)
  const duration    = Number(nodeData.duration || 60)
  const attendees   = resolveVariables(nodeData.attendees   || "",        context)
  const description = resolveVariables(nodeData.description || "",        context)
  const orgId       = context.orgId || "default"

  console.log("📅 Google Calendar → Create:", title)
  console.log("   When:", nodeData.when)
  console.log("   Duration:", duration, "minutes")

  // ─── Handle "when" shortcuts ──────────────
  let start: Date

  switch (nodeData.when) {
    case "tomorrow_9am": {
      const d = new Date()
      d.setDate(d.getDate() + 1)
      d.setHours(9, 0, 0, 0)
      start = d
      break
    }
    case "next_monday": {
      const d   = new Date()
      const day = d.getDay()
      d.setDate(d.getDate() + ((1 + 7 - day) % 7 || 7))
      d.setHours(9, 0, 0, 0)
      start = d
      break
    }
    case "in_1_hour": {
      start = new Date(Date.now() + 60 * 60 * 1000)
      break
    }
    case "in_24_hours": {
      start = new Date(Date.now() + 24 * 60 * 60 * 1000)
      break
    }
    case "custom": {
      start = startTime
        ? new Date(startTime)
        : new Date(Date.now() + 24 * 60 * 60 * 1000)
      break
    }
    default: {
      // No "when" set — use startTime or default to tomorrow
      start = startTime
        ? new Date(startTime)
        : new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  }

  const end = new Date(start.getTime() + duration * 60 * 1000)

  console.log("   Start:", start.toISOString())
  console.log("   End:", end.toISOString())

  // ─── Connect to Google Calendar ───────────
  const auth     = await getAuthenticatedClient(orgId)
  const calendar = google.calendar({ version: "v3", auth })

  const event: any = {
    summary:     title,
    description,
    start: { dateTime: start.toISOString(), timeZone: "UTC" },
    end:   { dateTime: end.toISOString(),   timeZone: "UTC" },
  }

  // Add attendees if provided
  if (attendees) {
    event.attendees = attendees
      .split(",")
      .map((email: string) => ({ email: email.trim() }))
      .filter((a: any) => a.email && a.email.includes("@"))
  }

  const res = await calendar.events.insert({
    calendarId:  "primary",
    requestBody: event,
    sendUpdates: "all",
  })

  console.log("✅ Calendar event created:", res.data.htmlLink)

  return {
    calendar_created: true,
    calendar_id:      res.data.id,
    calendar_link:    res.data.htmlLink,
    calendar_title:   title,
    calendar_start:   start.toISOString(),
    calendar_end:     end.toISOString(),
    _lastNode:        nodeData.label,
  }
}