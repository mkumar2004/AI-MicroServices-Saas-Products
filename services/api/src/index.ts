import dotenv from "dotenv"
import path from "path"

// Ensure environment variables are loaded FIRST before any child module imports
dotenv.config()
dotenv.config({ path: path.resolve(__dirname, "../../../.env") })
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") })
dotenv.config({ path: path.resolve(process.cwd(), ".env") })

import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"

// Import domain routers
import aiRoutes from "./routes/ai"
import analyticsRoutes from "./routes/analytics"
import authRoutes from "./routes/auth"
import booksRoutes from "./routes/books"
import crmRoutes from "./routes/crm"
import deskRoutes from "./routes/desk"
import flowRoutes from "./routes/flow"
import hrRoutes from "./routes/hr"
import mailRoutes from "./routes/mail"
import storeRoutes from "./routes/store"

const app = express()

// Security & Parsing Middlewares
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || true,
  credentials: true
}))
app.use(morgan("dev"))
app.use(express.json({ limit: "50mb" }))
app.use(express.urlencoded({ limit: "50mb", extended: true }))

// Health Check
app.get(["/health", "/api/health"], (_req, res) => {
  res.json({
    status: "ok",
    service: "NexAOS Unified API",
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || "development"
  })
})

// Unified API Route Mounting
app.use("/api/ai", aiRoutes)
app.use("/api/analytics", analyticsRoutes)
app.use("/api/auth", authRoutes)
app.use("/api/books", booksRoutes)
app.use("/api/crm", crmRoutes)
app.use("/api/desk", deskRoutes)
app.use("/api/flow", flowRoutes)
app.use("/api/hr", hrRoutes)
app.use("/api/mail", mailRoutes)
app.use("/api/store", storeRoutes)

// 404 Handler
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Global Error Handler:", err)
  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Internal Server Error"
  })
})

// Standalone server listener for local execution
if (!process.env.VERCEL) {
  const PORT = Number(process.env.API_PORT || 4000)
  const server = app.listen(PORT, () => {
    console.log(`🚀 NexAOS Unified API running on http://localhost:${PORT}`)
    console.log(`🏥 Health check: http://localhost:${PORT}/api/health`)
  })

  server.on("error", (err: any) => {
    if (err.code === "EADDRINUSE") {
      console.warn(`⚠️ Port ${PORT} is in use. Retrying on port ${PORT + 1}...`)
      app.listen(PORT + 1, () => {
        console.log(`🚀 NexAOS Unified API running on http://localhost:${PORT + 1}`)
        console.log(`🏥 Health check: http://localhost:${PORT + 1}/api/health`)
      })
    } else {
      console.error("Server listener error:", err)
    }
  })
}

export default app
