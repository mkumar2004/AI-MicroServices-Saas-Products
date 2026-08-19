import { Server } from "socket.io"

// Global io instance
let ioInstance: Server | null = null

export const setIO = (io: Server) => {
  ioInstance = io
  console.log("🔌 Socket.io instance set")
}

export const getIO = (): Server | null => ioInstance

// ─── Emit workflow started ─────────────────
export const emitWorkflowStarted = (
  workflowId: string,
  nodeIds:    string[]
) => {
  if (!ioInstance) return
  ioInstance.to(`workflow:${workflowId}`).emit("workflow:started", {
    workflowId,
    nodeIds,
    timestamp: new Date().toISOString(),
  })
}

// ─── Emit node status ──────────────────────
export const emitNodeStatus = (
  workflowId: string,
  nodeId:     string,
  status:     "running" | "success" | "failed" | "skipped",
  data?: {
    result?: any
    error?:  string
    label?:  string
  }
) => {
  if (!ioInstance) return
  ioInstance.to(`workflow:${workflowId}`).emit("node:status", {
    workflowId,
    nodeId,
    status,
    result:    data?.result,
    error:     data?.error,
    label:     data?.label,
    timestamp: new Date().toISOString(),
  })
  console.log(`🔌 Emitted ${status} for node ${nodeId}`)
}

// ─── Emit workflow finished ────────────────
export const emitWorkflowFinished = (
  workflowId: string,
  success:    boolean,
  error?:     string
) => {
  if (!ioInstance) return
  ioInstance.to(`workflow:${workflowId}`).emit("workflow:finished", {
    workflowId,
    success,
    error,
    timestamp: new Date().toISOString(),
  })
}