"use client"
import { useEffect, useRef, useCallback } from "react"
import { io, Socket }                     from "socket.io-client"
import { useFlowStore }                   from "@/components/flow/store/flowStore"

interface NodeStatusEvent {
  workflowId: string
  nodeId:     string
  status:     "running" | "success" | "failed" | "skipped"
  result?:    any
  error?:     string
  label?:     string
  timestamp:  string
}

interface WorkflowFinishedEvent {
  workflowId: string
  success:    boolean
  error?:     string
  timestamp:  string
}

export const useFlowSocket = (workflowId: string | null) => {
  const socketRef  = useRef<Socket | null>(null)
  const { updateNodeData } = useFlowStore()

  const connect = useCallback(() => {
    if (!workflowId) return
    if (socketRef.current?.connected) return

    console.log("🔌 Connecting to flow socket...")

    const socket = io("http://localhost:4009", {
      transports: ["websocket", "polling"],
    })

    socketRef.current = socket

    socket.on("connect", () => {
      console.log("✅ Socket connected:", socket.id)
      socket.emit("watch_workflow", workflowId)
    })

    socket.on("watching", ({ workflowId: wId }) => {
      console.log("👀 Now watching:", wId)
    })

    // ─── Node status updates ───────────────
    socket.on("node:status", (event: NodeStatusEvent) => {
      console.log(`🔔 Node ${event.nodeId} → ${event.status}`)

      // Update node visual status in canvas
      updateNodeData(event.nodeId, {
        status:    event.status,
        result:    event.result,
        error:     event.error,
        updatedAt: event.timestamp,
      })
    })

    // ─── Workflow started ──────────────────
    socket.on("workflow:started", ({ nodeIds }) => {
      console.log("▶️ Workflow started — resetting nodes")
      // Reset all node statuses
      nodeIds.forEach((id: string) => {
        updateNodeData(id, { status: "", error: "", result: null })
      })
    })

    // ─── Workflow finished ─────────────────
    socket.on("workflow:finished", (event: WorkflowFinishedEvent) => {
      console.log(`🏁 Workflow finished: ${event.success ? "✅" : "❌"}`)
      if (!event.success && event.error) {
        console.error("Workflow error:", event.error)
      }
    })

    socket.on("disconnect", () => {
      console.log("🔌 Socket disconnected")
    })

    socket.on("connect_error", (err) => {
      console.error("Socket error:", err.message)
    })
  }, [workflowId, updateNodeData])

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      if (workflowId) {
        socketRef.current.emit("unwatch_workflow", workflowId)
      }
      socketRef.current.disconnect()
      socketRef.current = null
    }
  }, [workflowId])

  useEffect(() => {
    connect()
    return () => disconnect()
  }, [workflowId])

  return { socket: socketRef.current }
}