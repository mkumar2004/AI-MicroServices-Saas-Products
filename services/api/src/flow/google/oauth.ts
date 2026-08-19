import { google }  from "googleapis"
import { adminDb } from "../../config/firebase"
import dotenv      from "dotenv"

dotenv.config()

// ─── Create OAuth2 Client ──────────────────
export const createOAuthClient = () => {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  )
}

// ─── Get Auth URL for user to visit ────────
export const getAuthUrl = (orgId: string) => {
  const oauth2Client = createOAuthClient()

  const scopes = [
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube",
    "email",
    "profile",
  ]

  return oauth2Client.generateAuthUrl({
    access_type:  "offline",
    prompt:       "consent",
    scope:        scopes,
    state:        orgId, // pass orgId to callback
  })
}

// ─── Save tokens to Firestore ───────────────
export const saveTokens = async (
  orgId:  string,
  tokens: any
) => {
  await adminDb
    .collection("google_tokens")
    .doc(orgId)
    .set({
      tokens,
      orgId,
      updatedAt: new Date().toISOString(),
    })
  console.log("✅ Google tokens saved for org:", orgId)
}

// ─── Get OAuth client with tokens ──────────
export const getAuthenticatedClient = async (orgId: string) => {
  const tokenDoc = await adminDb
    .collection("google_tokens")
    .doc(orgId || "default")
    .get()

  if (!tokenDoc.exists) {
    throw new Error(
      "Google not connected. Visit /dashboard/flow/settings to connect Google."
    )
  }

  const { tokens } = tokenDoc.data()!
  const oauth2Client = createOAuthClient()
  oauth2Client.setCredentials(tokens)

  // Auto refresh if expired
  oauth2Client.on("tokens", async (newTokens) => {
    if (newTokens.refresh_token) {
      await saveTokens(orgId, { ...tokens, ...newTokens })
    }
  })

  return oauth2Client
}