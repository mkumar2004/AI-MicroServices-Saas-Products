import nodemailer from "nodemailer"
import dotenv     from "dotenv"
import path       from "path"

dotenv.config()
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") })
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") })
dotenv.config({ path: path.resolve(process.cwd(), ".env") })

export const transporter = nodemailer.createTransport({
  host:   process.env.MAIL_HOST || "smtp.gmail.com",
  port:   Number(process.env.MAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
})

// Only verify connection when credentials are configured
const hasMailCreds = !!(process.env.MAIL_USER?.trim() && process.env.MAIL_PASS?.trim())

if (hasMailCreds) {
  transporter.verify((error) => {
    if (error) {
      console.error("❌ Mail transporter error:", error.message)
    } else {
      console.log("✅ Mail transporter ready")
    }
  })
} else {
  console.warn("⚠️  Mail: no MAIL_USER/MAIL_PASS set — mail sending disabled in dev mode")
}