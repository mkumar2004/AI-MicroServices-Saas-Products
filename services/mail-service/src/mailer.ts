import nodemailer from "nodemailer"
import dotenv     from "dotenv"

dotenv.config()

export const transporter = nodemailer.createTransport({
  host:   process.env.MAIL_HOST || "smtp.gmail.com",
  port:   Number(process.env.MAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
})

// Verify connection
transporter.verify((error) => {
  if (error) {
    console.error("❌ Mail transporter error:", error.message)
  } else {
    console.log("✅ Mail transporter ready")
  }
})