import express        from "express"
import cors           from "cors"
import helmet         from "helmet"
import dotenv         from "dotenv"
import invoiceRoutes  from "./routes/invoice.routes"
import expenseRoutes  from "./routes/expense.routes"
import summaryRoutes  from "./routes/summary.routes"

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 4006

app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}))
app.use(express.json())

// ─── ROUTES ────────────────────────────────
app.use("/api/books/invoices", invoiceRoutes)
app.use("/api/books/expenses", expenseRoutes)
app.use("/api/books/summary",  summaryRoutes)

// ─── HEALTH ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ success: true, service: "books-service", status: "ok" })
})

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

app.listen(PORT, () => {
  console.log(`📚 Books Service running on http://localhost:${PORT}`)
})