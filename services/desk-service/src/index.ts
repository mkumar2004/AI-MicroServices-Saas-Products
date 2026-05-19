import express      from "express"
import cors         from "cors"
import helmet       from "helmet"
import dotenv       from "dotenv"
import http         from "http"
import { Server }   from "socket.io"
import ticketRoutes from "./routes/ticket.routes"
import chatRoutes   from "./routes/chat.routes"
import { adminDb }  from "./firebase"

dotenv.config()

const app    = express()
const server = http.createServer(app)
const PORT   = process.env.PORT || 4005

// ─── SOCKET.IO SETUP ───────────────────────
const io = new Server(server, {
  cors: {
    origin:  process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
})

// ─── MIDDLEWARE ────────────────────────────
app.use(helmet())
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}))
app.use(express.json())

// ─── ROUTES ────────────────────────────────
app.use("/api/desk/tickets", ticketRoutes)
app.use("/api/desk/chat",    chatRoutes)

// ─── HEALTH ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ success: true, service: "desk-service", status: "ok" })
})

// ─── SOCKET.IO LIVE CHAT ───────────────────
io.on("connection", (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`)

  // Join a chat session room
  socket.on("join_session", (sessionId: string) => {
    socket.join(sessionId)
    console.log(`User joined session: ${sessionId}`)
  })

  // Send a message
  socket.on("send_message", async (data: {
    sessionId: string
    message:   string
    sender:    string
    orgId:     string
  }) => {
    try {
      // Save message to Firestore
      const ref = adminDb.collection("chat_messages").doc()
      const msg = {
        id:        ref.id,
        sessionId: data.sessionId,
        message:   data.message,
        sender:    data.sender,
        orgId:     data.orgId,
        createdAt: new Date().toISOString(),
      }
      await ref.set(msg)

      // Broadcast to all in session room
      io.to(data.sessionId).emit("new_message", msg)
    } catch (error) {
      console.error("Socket message error:", error)
    }
  })

  // Create new chat session
  socket.on("create_session", async (data: {
    visitorName:  string
    visitorEmail: string
    orgId:        string
  }) => {
    try {
      const ref     = adminDb.collection("chat_sessions").doc()
      const session = {
        id:           ref.id,
        visitorName:  data.visitorName,
        visitorEmail: data.visitorEmail,
        status:       "active",
        orgId:        data.orgId,
        createdAt:    new Date().toISOString(),
      }
      await ref.set(session)
      socket.emit("session_created", session)
      socket.join(session.id)
    } catch (error) {
      console.error("Session creation error:", error)
    }
  })

  socket.on("disconnect", () => {
    console.log(`🔌 Client disconnected: ${socket.id}`)
  })
})

// ─── START ─────────────────────────────────
server.listen(PORT, () => {
  console.log(`🎧 Desk Service running on http://localhost:${PORT}`)
  console.log(`💬 Live Chat Socket.io ready`)
})