import express          from "express"
import cors             from "cors"
import helmet           from "helmet"
import dotenv           from "dotenv"
import employeeRoutes   from "./routes/employee.routes"
import leaveRoutes      from "./routes/leave.routes"
import attendanceRoutes from "./routes/attendance.routes"
import payrollRoutes    from "./routes/payroll.routes"

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 4007

app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}))
app.use(express.json())

// ─── ROUTES ────────────────────────────────
app.use("/api/hr/employees",  employeeRoutes)
app.use("/api/hr/leaves",     leaveRoutes)
app.use("/api/hr/attendance", attendanceRoutes)
app.use("/api/hr/payroll",    payrollRoutes)

// ─── HEALTH ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ success: true, service: "hr-service", status: "ok" })
})

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

app.listen(PORT, () => {
  console.log(`👤 HR Service running on http://localhost:${PORT}`)
})