"use client"
import { useEffect, useState, useRef } from "react"
import { useAuth } from "@/context/AuthContext"
import { io, Socket } from "socket.io-client"
import { Send, MessageSquare } from "lucide-react"
import toast from "react-hot-toast"

interface Message {
  id:        string
  message:   string
  sender:    string
  createdAt: string
}

interface Session {
  id:           string
  visitorName:  string
  visitorEmail: string
  status:       string
  createdAt:    string
}

export default function ChatPage() {
  const { user, getToken } = useAuth()
  const [socket,   setSocket]   = useState<Socket | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [selected, setSelected] = useState<Session | null>(null)
  const [input,    setInput]    = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  // ─── Connect Socket ──────────────────────
  useEffect(() => {
    const s = io("http://localhost:4005")
    setSocket(s)
    return () => { s.disconnect() }
  }, [])

  // ─── Listen for messages ─────────────────
  useEffect(() => {
    if (!socket) return
    socket.on("new_message", (msg: Message) => {
      setMessages((prev) => [...prev, msg])
    })
  }, [socket])

  // ─── Scroll to bottom ────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // ─── Load sessions ───────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken()
        const res   = await fetch("http://localhost:4005/api/desk/chat/sessions", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data.success) setSessions(data.data)
      } catch {
        toast.error("Failed to load sessions")
      }
    }
    load()
  }, [])

  // ─── Select session ──────────────────────
  const selectSession = async (session: Session) => {
    setSelected(session)
    socket?.emit("join_session", session.id)

    try {
      const token = await getToken()
      const res   = await fetch(
        `http://localhost:4005/api/desk/chat/sessions/${session.id}/messages`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      const data = await res.json()
      if (data.success) setMessages(data.data)
    } catch {
      toast.error("Failed to load messages")
    }
  }

  // ─── Send message ─────────────────────────
  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !selected || !socket) return
    socket.emit("send_message", {
      sessionId: selected.id,
      message:   input,
      sender:    user?.email || "agent",
      orgId:     "",
    })
    setInput("")
  }

  return (
    <div className="flex gap-6 h-[calc(100vh-180px)]">

      {/* Sessions List */}
      <div className="w-72 shrink-0 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h3 className="font-semibold text-white">Live Chat</h3>
          <p className="text-xs text-gray-500 mt-0.5">{sessions.length} sessions</p>
        </div>

        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 text-gray-600 p-4">
            <MessageSquare size={32} className="mb-2" />
            <p className="text-sm text-center">No chat sessions yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800 overflow-y-auto flex-1">
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => selectSession(session)}
                className={`w-full text-left p-4 hover:bg-gray-800/50 transition-colors ${
                  selected?.id === session.id ? "bg-gray-800" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-white text-xs font-semibold">
                      {session.visitorName?.[0]?.toUpperCase() || "V"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {session.visitorName}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {session.visitorEmail}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chat Window */}
      <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl flex flex-col overflow-hidden">
        {selected ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-800">
              <p className="font-semibold text-white">{selected.visitorName}</p>
              <p className="text-xs text-gray-500">{selected.visitorEmail}</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => {
                const isAgent = msg.sender === user?.email
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isAgent ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2.5 rounded-2xl text-sm ${
                        isAgent
                          ? "bg-blue-600 text-white rounded-br-sm"
                          : "bg-gray-800 text-gray-200 rounded-bl-sm"
                      }`}
                    >
                      {msg.message}
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={sendMessage}
              className="p-4 border-t border-gray-800 flex gap-3"
            >
              <input
                type="text"
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl transition-colors"
              >
                <Send size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex items-center justify-center flex-1 text-gray-600">
            <div className="text-center">
              <MessageSquare size={40} className="mx-auto mb-3" />
              <p className="font-medium">Select a chat session</p>
              <p className="text-sm mt-1">Choose a session from the left</p>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}