"use client"
import { useState, useRef, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import {
  Brain,
  Send,
  Trash2,
  Sparkles,
  User,
} from "lucide-react"
import toast from "react-hot-toast"

interface Message {
  role:    "user" | "assistant"
  content: string
}

const suggestions = [
  "Summarize my business performance",
  "How many products do I have?",
  "Write a product description for wireless earbuds",
  "Generate an invoice note for Net 30 payment terms",
  "Write a job description for a Sales Manager",
  "What should I focus on today?",
]

const products = [
  { id: "dashboard", label: "All Products" },
  { id: "store",     label: "NexaStore"    },
  { id: "crm",       label: "NexaCRM"      },
  { id: "mail",      label: "NexaMail"     },
  { id: "desk",      label: "NexaDesk"     },
  { id: "books",     label: "NexaBooks"    },
  { id: "hr",        label: "NexaHR"       },
]

export default function AIPage() {
  const { getToken }  = useAuth()
  const [messages,    setMessages]    = useState<Message[]>([])
  const [input,       setInput]       = useState("")
  const [loading,     setLoading]     = useState(false)
  const [product,     setProduct]     = useState("dashboard")
  const [streaming,   setStreaming]   = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, streaming])

  const sendMessage = async (text?: string) => {
    const userMessage = text || input.trim()
    if (!userMessage || loading) return

    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: userMessage },
    ]

    setMessages(newMessages)
    setInput("")
    setLoading(true)
    setStreaming("")

    try {
      const token = await getToken()

      // Use streaming endpoint
      const res = await fetch("http://localhost:4008/api/ai/stream", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: userMessage,
          product,
          history: messages.map((m) => ({
            role:    m.role,
            content: m.content,
          })),
        }),
      })

      if (!res.ok) throw new Error("AI request failed")

      const reader  = res.body?.getReader()
      const decoder = new TextDecoder()
      let   fullText = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          const lines = chunk.split("\n")

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6))
                if (data.text) {
                  fullText += data.text
                  setStreaming(fullText)
                }
                if (data.done) {
                  setMessages([
                    ...newMessages,
                    { role: "assistant", content: fullText },
                  ])
                  setStreaming("")
                }
              } catch {}
            }
          }
        }
      }
    } catch (error: any) {
      toast.error("AI request failed")
      setMessages([
        ...newMessages,
        {
          role:    "assistant",
          content: "Sorry, I encountered an error. Please try again.",
        },
      ])
      setStreaming("")
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([])
    setStreaming("")
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center">
            <Brain size={20} className="text-cyan-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">NexaAI</h2>
            <p className="text-xs text-gray-500">Powered by Llama 3.3</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Product Context */}
          <select
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
          <button
            onClick={clearChat}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">

        {/* Empty State */}
        {messages.length === 0 && !streaming && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-4">
              <Sparkles size={28} className="text-cyan-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">
              How can I help you today?
            </h3>
            <p className="text-gray-500 text-sm mb-8 max-w-md">
              Ask me anything about your business. I can help with
              products, customers, invoices, employees and more.
            </p>

            {/* Suggestions */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-2xl">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-left px-4 py-3 bg-gray-900 border border-gray-800 hover:border-cyan-500/30 hover:bg-cyan-500/5 rounded-xl text-sm text-gray-400 hover:text-white transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex gap-3 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="w-8 h-8 bg-cyan-500/10 rounded-full flex items-center justify-center shrink-0 mt-1">
                <Brain size={14} className="text-cyan-400" />
              </div>
            )}
            <div
              className={`max-w-2xl px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-br-sm"
                  : "bg-gray-900 border border-gray-800 text-gray-200 rounded-bl-sm"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shrink-0 mt-1">
                <User size={14} className="text-white" />
              </div>
            )}
          </div>
        ))}

        {/* Streaming response */}
        {streaming && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 bg-cyan-500/10 rounded-full flex items-center justify-center shrink-0 mt-1">
              <Brain size={14} className="text-cyan-400" />
            </div>
            <div className="max-w-2xl px-4 py-3 rounded-2xl rounded-bl-sm bg-gray-900 border border-gray-800 text-gray-200 text-sm leading-relaxed">
              <p className="whitespace-pre-wrap">{streaming}</p>
              <span className="inline-block w-1.5 h-4 bg-cyan-400 ml-0.5 animate-pulse" />
            </div>
          </div>
        )}

        {/* Loading dots */}
        {loading && !streaming && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 bg-cyan-500/10 rounded-full flex items-center justify-center shrink-0">
              <Brain size={14} className="text-cyan-400" />
            </div>
            <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-gray-900 border border-gray-800">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "0ms"   }} />
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-3">
        <div className="flex gap-3 items-end">
          <textarea
            rows={1}
            placeholder={`Ask NexaAI anything about your ${
              products.find((p) => p.id === product)?.label || "business"
            }...`}
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              e.target.style.height = "auto"
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none resize-none text-sm leading-relaxed py-1"
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="p-2.5 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors shrink-0"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-xs text-gray-600 mt-2 px-1">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>

    </div>
  )
}