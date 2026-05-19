import express        from "express"
import cors           from "cors"
import helmet         from "helmet"
import dotenv         from "dotenv"
import contactRoutes  from "./routes/contact.routes"
import dealRoutes     from "./routes/deal.routes"

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 4003

app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}))
app.use(express.json())

// ─── ROUTES ────────────────────────────────
app.use("/api/crm/contacts", contactRoutes)
app.use("/api/crm/deals",    dealRoutes)

// ─── HEALTH ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ success: true, service: "crm-service", status: "ok" })
})

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

app.listen(PORT, () => {
  console.log(`👥 CRM Service running on http://localhost:${PORT}`)
})