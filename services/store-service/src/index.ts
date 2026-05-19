import express       from "express"
import cors          from "cors"
import helmet        from "helmet"
import dotenv        from "dotenv"
import productRoutes from "./routes/product.routes"
import orderRoutes   from "./routes/order.routes"
import storeBuilderRoutes from "./routes/storebuilder.routes"
import stockRoutes from "./routes/stock.routes"
import paymentRoutes from "./routes/payment.routes"

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 4002

app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}))
app.use(express.json({ limit: "50mb" }))
app.use(express.urlencoded({ limit: "50mb", extended: true }))

// ─── ROUTES ────────────────────────────────
app.use("/api/store/products", productRoutes)
app.use("/api/store/orders",   orderRoutes)
app.use("/api/store/builder", storeBuilderRoutes)
app.use("/api/store/stock", stockRoutes)
app.use("/api/store/payment", paymentRoutes)
// ─── HEALTH ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ success: true, service: "store-service", status: "ok" })
})

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

app.listen(PORT, () => {
  console.log(`🛒 Store Service running on http://localhost:${PORT}`)
})