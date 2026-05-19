"use client"
import { useState, useRef, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import { Brain, Send, X, Minimize2 } from "lucide-react"
import { usePathname } from "next/navigation"

interface Message {
  role:    "user" | "assistant"
  content: string
}

export default function AIWidget() {
  const { getToken }  = useAuth()
  const pathname      = usePathname()
  const [open,    setOpen]    = useState(false)
  const [messages,setMessages]= useState<Message[]>([])
  const [input,   setInput]   = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Detect current product from pathname
  const getProduct = () => {
    if (pathname.includes("/store"))   return "store"
    if (pathname.includes("/crm"))     return "crm"
    if (pathname.includes("/mail"))    return "mail"
    if (pathname.includes("/desk"))    return "desk"
    if (pathname.includes("/books"))   return "books"
    if (pathname.includes("/hr"))      return "hr"
    return "dashboard"
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMsg = input.trim()
    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: userMsg },
    ]
    setMessages(newMessages)
    setInput("")
    setLoading(true)

    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4008/api/ai/chat", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: userMsg,
          product: getProduct(),
          history: messages.slice(-6).map((m) => ({
            role:    m.role,
            content: m.content,
          })),
        }),
      })
      const data = await res.json()
      if (data.success) {
        setMessages([
          ...newMessages,
          { role: "assistant", content: data.data.reply },
        ])
      }
    } catch {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Sorry, something went wrong." },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 w-12 h-12 bg-cyan-600 hover:bg-cyan-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-50"
        >
          <Brain size={20} />
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-6 right-6 w-80 h-96 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b border-gray-800 bg-gray-900">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-cyan-500/10 rounded-lg flex items-center justify-center">
                <Brain size={14} className="text-cyan-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">NexaAI</p>
                <p className="text-xs text-gray-500 capitalize">{getProduct()}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setOpen(false)}
                className="p-1 text-gray-500 hover:text-white rounded-lg transition-colors"
              >
                <Minimize2 size={14} />
              </button>
              <button
                onClick={() => { setOpen(false); setMessages([]) }}
                className="p-1 text-gray-500 hover:text-white rounded-lg transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-gray-600 text-xs mt-4">
                <Brain size={24} className="mx-auto mb-2 text-gray-700" />
                Ask me anything about your {getProduct()}
              </div>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-800 text-gray-200"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-3 py-2 bg-gray-800 rounded-xl">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-800 flex gap-2">
            <input
              type="text"
              placeholder="Ask anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") sendMessage() }}
              className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 text-xs"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="p-2 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white rounded-xl transition-colors"
            >
              <Send size={13} />
            </button>
          </div>

        </div>
      )}
    </>
  )
}