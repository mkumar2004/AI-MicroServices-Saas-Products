import dotenv         from "dotenv"
dotenv.config()
import express        from "express"
import cors           from "cors"
import helmet         from "helmet"
import http           from "http"
import { Server }     from "socket.io"
import cron           from "node-cron"
import workflowRoutes from "./routes/workflow.routes"
import logRoutes      from "./routes/log.routes"
import webhookRoutes  from "./routes/webhook.routes"
import googleRoutes   from "./routes/google.routes"
import commsRoutes    from "./routes/comms.routes"
import queueRoutes    from "./routes/queue.routes"
import { adminDb }    from "./firebase"
import { setIO }      from "./socket"
import {
  createWorker,
  addWorkflowJob,
  getQueueStats,
} from "./queue"

const app    = express()
const server = http.createServer(app)
const PORT   = process.env.PORT || 4009

// ─── Socket.io ─────────────────────────────
const io = new Server(server, {
  cors: {
    origin:  process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
})

// Set global io instance
setIO(io)

io.on("connection", (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`)

  // Client watches a specific workflow
  socket.on("watch_workflow", (workflowId: string) => {
    socket.join(`workflow:${workflowId}`)
    console.log(`👀 Watching workflow: ${workflowId}`)
    socket.emit("watching", { workflowId })
  })

  socket.on("unwatch_workflow", (workflowId: string) => {
    socket.leave(`workflow:${workflowId}`)
  })

  socket.on("disconnect", () => {
    console.log(`🔌 Disconnected: ${socket.id}`)
  })
})

// ─── Middleware ────────────────────────────
app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}))
app.use(express.json())

// ─── Routes ────────────────────────────────
app.use("/api/flow/workflows", workflowRoutes)
app.use("/api/flow/logs",      logRoutes)
app.use("/api/flow/webhook",   webhookRoutes)
app.use("/api/flow/google",    googleRoutes)
app.use("/api/flow/comms",     commsRoutes)
app.use("/api/flow/queue",     queueRoutes)

// ─── Health ────────────────────────────────
app.get("/health", async (_req, res) => {
  try {
    const stats = await getQueueStats()
    res.json({ success: true, service: "flow-service", status: "ok", queue: stats })
  } catch {
    res.json({ success: true, service: "flow-service", status: "ok" })
  }
})

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" })
})

// ─── Start worker ──────────────────────────
createWorker()
console.log("✅ In-memory queue ready")

// ─── Cron ──────────────────────────────────
cron.schedule("* * * * *", async () => {
  try {
    const snapshot = await adminDb
      .collection("workflows")
      .where("enabled",      "==", true)
      .where("trigger.type", "==", "schedule")
      .get()

    for (const doc of snapshot.docs) {
      const workflow = doc.data()
      const cronExp  = workflow.trigger?.cron
      if (!cronExp || !cron.validate(cronExp)) continue
      await addWorkflowJob(doc.id, {
        triggeredBy: "schedule",
        triggeredAt: new Date().toISOString(),
        orgId:       workflow.orgId,
      })
    }
  } catch (error: any) {
    console.error("Cron error:", error.message)
  }
})

// ─── Start ─────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n⚡ Flow Service on http://localhost:${PORT}`)
  console.log(`🔌 Socket.io ready`)
  console.log(`⏰ Cron scheduler active`)
})

process.on("SIGTERM", () => {
  console.log("Shutting down...")
  process.exit(0)
})