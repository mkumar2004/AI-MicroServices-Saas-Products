import express    from "express"
import cors       from "cors"
import helmet     from "helmet"
import dotenv     from "dotenv"
import chatRoutes from "./routes/chat.routes"

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 4008

app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}))
app.use(express.json())

// ─── ROUTES ────────────────────────────────
app.use("/api/ai", chatRoutes)

// ─── HEALTH ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    success: true,
    service: "ai-service",
    status:  "ok",
    model:   process.env.GROQ_MODEL,
  })
})

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

app.listen(PORT, () => {
  console.log(`🤖 AI Service running on http://localhost:${PORT}`)
  console.log(`🧠 Using model: ${process.env.GROQ_MODEL}`)
})