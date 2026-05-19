import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import { createProxyMiddleware } from "http-proxy-middleware"
import dotenv from "dotenv"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// ─── MIDDLEWARE ────────────────────────────
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}))
app.use(morgan("dev"))
app.use(express.json())

// ─── HEALTH CHECK ─────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: {
      auth:      "http://localhost:4001",
      store:     "http://localhost:4002",
      crm:       "http://localhost:4003",
      mail:      "http://localhost:4004",
      desk:      "http://localhost:4005",
      books:     "http://localhost:4006",
      hr:        "http://localhost:4007",
      ai:        "http://localhost:4008",
      flow:      "http://localhost:4009",
      analytics: "http://localhost:4010",
    }
  })
})

// ─── SERVICE ROUTES ────────────────────────
const services: Record<string, string> = {
  "/api/auth":      "http://localhost:4001",
  "/api/store":     "http://localhost:4002",
  "/api/crm":       "http://localhost:4003",
  "/api/mail":      "http://localhost:4004",
  "/api/desk":      "http://localhost:4005",
  "/api/books":     "http://localhost:4006",
  "/api/hr":        "http://localhost:4007",
  "/api/ai":        "http://localhost:4008",
  "/api/flow":      "http://localhost:4009",
  "/api/analytics": "http://localhost:4010",
}

// ─── REGISTER PROXY ROUTES ─────────────────
Object.entries(services).forEach(([path, target]) => {
  app.use(
    path,
    createProxyMiddleware({
      target,
      changeOrigin: true,
      logLevel: "silent",
    })
  )
})

// ─── 404 HANDLER ──────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

// ─── START ─────────────────────────────────
app.listen(PORT, () => {
  console.log(`��� API Gateway running on http://localhost:${PORT}`)
  console.log(`��� Health check: http://localhost:${PORT}/health`)
})
