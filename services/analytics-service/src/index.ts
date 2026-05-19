import express        from "express"
import cors           from "cors"
import helmet         from "helmet"
import dotenv         from "dotenv"
import overviewRoutes from "./routes/overview.routes"
import salesRoutes    from "./routes/sales.routes"

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 4010

app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}))
app.use(express.json())

// ─── ROUTES ────────────────────────────────
app.use("/api/analytics/overview", overviewRoutes)
app.use("/api/analytics/sales",    salesRoutes)

// ─── HEALTH ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ success: true, service: "analytics-service", status: "ok" })
})

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

app.listen(PORT, () => {
  console.log(`📊 Analytics Service running on http://localhost:${PORT}`)
})