import express    from "express"
import cors       from "cors"
import helmet     from "helmet"
import dotenv     from "dotenv"
import authRoutes from "./routes/auth.routes"

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 4001

// ─── MIDDLEWARE ────────────────────────────
app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}))
app.use(express.json())

// ─── ROUTES ────────────────────────────────
app.use("/api/auth", authRoutes)

// ─── 404 ───────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

// ─── START ─────────────────────────────────
app.listen(PORT, () => {
  console.log(`��� Auth Service running on http://localhost:${PORT}`)
})
