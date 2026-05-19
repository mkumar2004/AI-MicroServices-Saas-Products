import express    from "express"
import cors       from "cors"
import helmet     from "helmet"
import dotenv     from "dotenv"
import mailRoutes from "./routes/mail.routes"

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 4004

app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}))
app.use(express.json())

// ─── ROUTES ────────────────────────────────
app.use("/api/mail", mailRoutes)

// ─── HEALTH ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ success: true, service: "mail-service", status: "ok" })
})

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

app.listen(PORT, () => {
  console.log(`📧 Mail Service running on http://localhost:${PORT}`)
})