// import nodemailer           from "nodemailer"
// import { resolveVariables } from "../resolver"
// import dotenv               from "dotenv"

// dotenv.config()

// export const executeGmailSend = async (
//   nodeData: any,
//   context:  Record<string, any>
// ): Promise<Record<string, any>> => {

//   console.log("📧 Gmail executor called")
//   console.log("   MAIL_USER:", process.env.MAIL_USER)
//   console.log("   MAIL_PASS:", process.env.MAIL_PASS ? "✅ set" : "❌ NOT SET")
//   console.log("   MAIL_HOST:", process.env.MAIL_HOST)

//   const to      = resolveVariables(nodeData.to      || "", context)
//   const subject = resolveVariables(nodeData.subject || "", context)
//   const body    = resolveVariables(nodeData.body    || "", context)
//   const cc      = resolveVariables(nodeData.cc      || "", context)

//   console.log("   To:", to)
//   console.log("   Subject:", subject)
//   console.log("   Body:", body?.slice(0, 100))

//   if (!to) throw new Error("Gmail: 'to' is empty — check your Gmail node config")
//   if (!subject) throw new Error("Gmail: 'subject' is empty")
//   if (!process.env.MAIL_USER) throw new Error("Gmail: MAIL_USER not set in .env")
//   if (!process.env.MAIL_PASS) throw new Error("Gmail: MAIL_PASS not set in .env")

//   const transporter = nodemailer.createTransport({
//     host:   process.env.MAIL_HOST || "smtp.gmail.com",
//     port:   Number(process.env.MAIL_PORT) || 587,
//     secure: false,
//     auth: {
//       user: process.env.MAIL_USER,
//       pass: process.env.MAIL_PASS,
//     },
//     tls: {
//       rejectUnauthorized: false,
//     },
//   })

//   // Verify connection first
//   try {
//     await transporter.verify()
//     console.log("   ✅ SMTP connection verified")
//   } catch (verifyErr: any) {
//     console.error("   ❌ SMTP verify failed:", verifyErr.message)
//     throw new Error(`Gmail SMTP error: ${verifyErr.message}. Check MAIL_USER and MAIL_PASS in .env`)
//   }

//   const info = await transporter.sendMail({
//     from:    process.env.MAIL_FROM || process.env.MAIL_USER,
//     to,
//     cc:      cc || undefined,
//     subject,
//     html:    body || subject,
//     text:    (body || subject).replace(/<[^>]*>/g, ""),
//   })

//   console.log("   ✅ Email sent! MessageId:", info.messageId)

//   return {
//     gmail_sent:      true,
//     gmail_to:        to,
//     gmail_subject:   subject,
//     gmail_messageId: info.messageId,
//     _lastNode:       nodeData.label,
//   }
// }

import { google }               from "googleapis"
import { getAuthenticatedClient } from "../google/oauth"
import { resolveVariables }     from "../resolver"
import nodemailer               from "nodemailer"
import dotenv                   from "dotenv"

dotenv.config()

export const executeGmailSend = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const to      = resolveVariables(nodeData.to      || "", context)
  const subject = resolveVariables(nodeData.subject || "", context)
  const body    = resolveVariables(nodeData.body    || "", context)
  const cc      = resolveVariables(nodeData.cc      || "", context)
  const orgId   = context.orgId || "default"

  console.log("📧 Gmail Send →", to, "|", subject)

  if (!to)      throw new Error("Gmail: 'To' field is empty")
  if (!subject) throw new Error("Gmail: 'Subject' field is empty")

  // ─── Try OAuth first ──────────────────────
  try {
    const auth    = await getAuthenticatedClient(orgId)
    const gmail   = google.gmail({ version: "v1", auth })

    // Build email in RFC 2822 format
    const emailLines = [
      `From: NexaOS <me>`,
      `To: ${to}`,
      cc ? `Cc: ${cc}` : "",
      `Subject: ${subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/html; charset=utf-8`,
      "",
      body || subject,
    ].filter(Boolean)

    const email   = emailLines.join("\r\n")
    const encoded = Buffer.from(email)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "")

    const result = await gmail.users.messages.send({
      userId:      "me",
      requestBody: { raw: encoded },
    })

    console.log("✅ Gmail sent via OAuth! ID:", result.data.id)

    return {
      gmail_sent:    true,
      gmail_to:      to,
      gmail_subject: subject,
      gmail_id:      result.data.id,
      gmail_method:  "oauth",
      _lastNode:     nodeData.label,
    }
  } catch (oauthErr: any) {
    console.log("⚠️ OAuth failed, trying SMTP:", oauthErr.message)
  }

  // ─── Fallback to SMTP ─────────────────────
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
    throw new Error(
      "Gmail failed: Google not connected AND SMTP not configured. " +
      "Either connect Google OAuth or add MAIL_USER/MAIL_PASS to .env"
    )
  }

  const transporter = nodemailer.createTransport({
    host:   process.env.MAIL_HOST || "smtp.gmail.com",
    port:   Number(process.env.MAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
    tls: { rejectUnauthorized: false },
  })

  const info = await transporter.sendMail({
    from:    process.env.MAIL_FROM || process.env.MAIL_USER,
    to,
    cc:      cc || undefined,
    subject,
    html:    body || subject,
    text:    (body || subject).replace(/<[^>]*>/g, ""),
  })

  console.log("✅ Gmail sent via SMTP! ID:", info.messageId)

  return {
    gmail_sent:    true,
    gmail_to:      to,
    gmail_subject: subject,
    gmail_id:      info.messageId,
    gmail_method:  "smtp",
    _lastNode:     nodeData.label,
  }
}