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

// ─── SERVICE CONFIGURATION ─────────────────
const serviceUrls = {
  auth:      process.env.AUTH_SERVICE_URL      || "http://localhost:4001",
  store:     process.env.STORE_SERVICE_URL     || "http://localhost:4002",
  crm:       process.env.CRM_SERVICE_URL       || "http://localhost:4003",
  mail:      process.env.MAIL_SERVICE_URL      || "http://localhost:4004",
  desk:      process.env.DESK_SERVICE_URL      || "http://localhost:4005",
  books:     process.env.BOOKS_SERVICE_URL     || "http://localhost:4006",
  hr:        process.env.HR_SERVICE_URL        || "http://localhost:4007",
  ai:        process.env.AI_SERVICE_URL        || "http://localhost:4008",
  flow:      process.env.FLOW_SERVICE_URL      || "http://localhost:4009",
  analytics: process.env.ANALYTICS_SERVICE_URL || "http://localhost:4010",
}

// ─── HEALTH CHECK ───────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: serviceUrls
  })
})

// ─── SERVICE ROUTES ─────────────────────────
const services: Record<string, string> = {
  "/api/auth":      serviceUrls.auth,
  "/api/store":     serviceUrls.store,
  "/api/crm":       serviceUrls.crm,
  "/api/mail":      serviceUrls.mail,
  "/api/desk":      serviceUrls.desk,
  "/api/books":     serviceUrls.books,
  "/api/hr":        serviceUrls.hr,
  "/api/ai":        serviceUrls.ai,
  "/api/flow":      serviceUrls.flow,
  "/api/analytics": serviceUrls.analytics,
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
