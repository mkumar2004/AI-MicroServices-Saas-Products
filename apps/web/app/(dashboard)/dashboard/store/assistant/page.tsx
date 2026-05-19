"use client"
import { useState, useRef, useEffect } from "react"
import { useAuth }                     from "@/context/AuthContext"
import {
  Sparkles, Send, Loader2, Bot,
  User, TrendingUp, Package,
  ShoppingCart, BarChart3, Zap,
  ChevronRight, RefreshCw, X,
} from "lucide-react"
import toast from "react-hot-toast"

interface Message {
  id:        string
  role:      "user" | "assistant"
  content:   string
  timestamp: Date
  actions?:  Action[]
  data?:     any
}

interface Action {
  label:   string
  type:    string
  payload?: any
}

// ─── Quick prompts ──────────────────────────
const QUICK_PROMPTS = [
  { icon: TrendingUp,   label: "Best selling products",      prompt: "Show me my best selling products and why they sell well"               },
  { icon: Package,      label: "Low stock alert",            prompt: "Which products are low on stock and what should I do?"                 },
  { icon: ShoppingCart, label: "Recent orders analysis",     prompt: "Analyze my recent orders and give me insights"                        },
  { icon: BarChart3,    label: "Revenue report",             prompt: "Give me a revenue report and growth suggestions"                       },
  { icon: Zap,          label: "Add flash sale",             prompt: "I want to create a flash sale. What products should I discount?"      },
  { icon: Sparkles,     label: "Improve product listings",   prompt: "How can I improve my product listings to get more sales?"             },
]

export default function StoreAssistantPage() {
  const { getToken } = useAuth()

  const [messages,  setMessages]  = useState<Message[]>([
    {
      id:        "welcome",
      role:      "assistant",
      content:   "👋 Hi! I'm your NexaStore AI Assistant. I can help you manage your store, analyze sales, optimize products, and much more.\n\nWhat would you like to do today?",
      timestamp: new Date(),
    },
  ])
  const [input,     setInput]     = useState("")
  const [loading,   setLoading]   = useState(false)
  const [storeData, setStoreData] = useState<any>(null)

  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef  = useRef<HTMLInputElement>(null)

  // ─── Auto scroll ───────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // ─── Load store data for context ───────────
  useEffect(() => {
    const loadStoreData = async () => {
      try {
        const token = await getToken()
        const [productsRes, ordersRes, stockRes] = await Promise.all([
          fetch("http://localhost:4002/api/store/products", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:4002/api/store/orders", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:4002/api/store/stock/stats", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ])

        const products = await productsRes.json()
        const orders   = await ordersRes.json()
        const stock    = await stockRes.json()

        setStoreData({
          products:  products.data  || [],
          orders:    orders.data    || [],
          stockStats:stock.data     || {},
        })
      } catch {}
    }
    loadStoreData()
  }, [])

  // ─── Send message ──────────────────────────
  const sendMessage = async (text?: string) => {
    const messageText = text || input.trim()
    if (!messageText || loading) return

    setInput("")

    // Add user message
    const userMsg: Message = {
      id:        Date.now().toString(),
      role:      "user",
      content:   messageText,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)

    try {
      const token = await getToken()

      // Build context from store data
      const context = storeData ? `
Store Context:
- Total Products: ${storeData.products.length}
- Total Orders: ${storeData.orders.length}
- Out of Stock: ${storeData.stockStats.outOfStock || 0}
- Low Stock: ${storeData.stockStats.lowStock || 0}
- Inventory Health: ${storeData.stockStats.healthScore || 100}%
- Top Products: ${storeData.products.slice(0, 3).map((p: any) => p.name).join(", ")}
- Recent Orders: ${storeData.orders.slice(0, 3).map((o: any) => o.orderNumber).join(", ")}
` : "No store data available yet."

      const systemPrompt = `You are an expert e-commerce AI assistant for NexaStore, a powerful online store platform built into NexaOS.

${context}

Your role is to:
1. Analyze store data and give actionable insights
2. Suggest improvements to increase sales
3. Help manage inventory and stock
4. Provide marketing and pricing strategies
5. Guide users through store features

Guidelines:
- Be specific and actionable in your advice
- Reference actual store data when available
- Suggest concrete next steps
- Keep responses focused and helpful
- Format responses clearly with sections when needed
- If suggesting actions, end with specific steps

Always be helpful, professional, and encouraging.`

      const res = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method:  "POST",
          headers: {
            "Content-Type":  "application/json",
            "Authorization": `Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model:       "llama-3.3-70b-versatile",
            max_tokens:  1000,
            temperature: 0.7,
            messages: [
              { role: "system",    content: systemPrompt },
              // Include last 6 messages for context
              ...messages.slice(-6).map((m) => ({
                role:    m.role,
                content: m.content,
              })),
              { role: "user", content: messageText },
            ],
          }),
        }
      )

      const data = await res.json()

      if (!data.choices?.[0]?.message?.content) {
        throw new Error("No response from AI")
      }

      const aiResponse = data.choices[0].message.content

      // Generate smart action buttons based on message
      const actions = generateActions(messageText, aiResponse)

      const assistantMsg: Message = {
        id:        (Date.now() + 1).toString(),
        role:      "assistant",
        content:   aiResponse,
        timestamp: new Date(),
        actions,
      }

      setMessages((prev) => [...prev, assistantMsg])
    } catch (error: any) {
      toast.error("AI failed: " + error.message)
      setMessages((prev) => [
        ...prev,
        {
          id:        (Date.now() + 1).toString(),
          role:      "assistant",
          content:   "Sorry, I encountered an error. Please check your GROQ API key in .env.local",
          timestamp: new Date(),
        },
      ])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  // ─── Generate action buttons ───────────────
  const generateActions = (
    userMsg: string,
    aiMsg:   string
  ): Action[] => {
    const actions: Action[] = []
    const lower = userMsg.toLowerCase()

    if (lower.includes("stock") || lower.includes("inventory")) {
      actions.push({
        label: "View Stock Dashboard",
        type:  "navigate",
        payload: { url: "/dashboard/store/stock" },
      })
      actions.push({
        label: "Send Stock Report",
        type:  "stock_report",
      })
    }

    if (lower.includes("product") || lower.includes("listing")) {
      actions.push({
        label: "View All Products",
        type:  "navigate",
        payload: { url: "/dashboard/store/products" },
      })
      actions.push({
        label: "Add New Product",
        type:  "navigate",
        payload: { url: "/dashboard/store/products/create" },
      })
    }

    if (lower.includes("order") || lower.includes("sale")) {
      actions.push({
        label: "View Orders",
        type:  "navigate",
        payload: { url: "/dashboard/store/orders" },
      })
    }

    if (lower.includes("flash sale") || lower.includes("discount")) {
      actions.push({
        label: "Create Flash Sale",
        type:  "flash_sale",
      })
    }

    if (lower.includes("map") || lower.includes("location")) {
      actions.push({
        label: "Open Product Map",
        type:  "navigate",
        payload: { url: "/dashboard/store/map" },
      })
    }

    if (lower.includes("report") || lower.includes("revenue") || lower.includes("analytic")) {
      actions.push({
        label: "View Analytics",
        type:  "navigate",
        payload: { url: "/dashboard/analytics" },
      })
    }

    return actions
  }

  // ─── Handle action click ───────────────────
  const handleAction = async (action: Action) => {
    if (action.type === "navigate") {
      window.location.href = action.payload.url
      return
    }

    if (action.type === "stock_report") {
      try {
        const token = await getToken()
        await fetch(
          "http://localhost:4002/api/store/stock/report/monthly",
          {
            method:  "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization:  `Bearer ${token}`,
            },
            body: JSON.stringify({ email: "your@email.com" }),
          }
        )
        toast.success("Stock report sent to your email!")
        sendMessage("I just sent the stock report. What else can I help with?")
      } catch {
        toast.error("Failed to send report")
      }
      return
    }

    if (action.type === "flash_sale") {
      sendMessage(
        "Let's set up a flash sale. Which products should I discount and by how much percentage?"
      )
      return
    }
  }

  // ─── Format AI message ─────────────────────
  const formatMessage = (content: string) => {
    return content
      .split("\n")
      .map((line, i) => {
        // Headers
        if (line.startsWith("## ")) {
          return (
            <p key={i} className="font-bold text-white text-base mt-3 mb-1">
              {line.replace("## ", "")}
            </p>
          )
        }
        if (line.startsWith("# ")) {
          return (
            <p key={i} className="font-bold text-white text-lg mt-3 mb-1">
              {line.replace("# ", "")}
            </p>
          )
        }
        // Bullet points
        if (line.startsWith("- ") || line.startsWith("• ")) {
          return (
            <div key={i} className="flex gap-2 my-0.5">
              <span className="text-blue-400 mt-0.5">•</span>
              <span>{line.replace(/^[-•] /, "")}</span>
            </div>
          )
        }
        // Numbered list
        if (/^\d+\. /.test(line)) {
          const num = line.match(/^(\d+)\. /)?.[1]
          return (
            <div key={i} className="flex gap-2 my-0.5">
              <span className="text-blue-400 font-bold min-w-4">{num}.</span>
              <span>{line.replace(/^\d+\. /, "")}</span>
            </div>
          )
        }
        // Bold text
        if (line.includes("**")) {
          const parts = line.split("**")
          return (
            <p key={i} className="my-0.5">
              {parts.map((part, j) =>
                j % 2 === 1
                  ? <strong key={j} className="text-white font-semibold">{part}</strong>
                  : part
              )}
            </p>
          )
        }
        // Empty line
        if (!line.trim()) return <div key={i} className="h-2" />
        // Normal text
        return <p key={i} className="my-0.5">{line}</p>
      })
  }

  return (
    <div className="flex flex-col h-full" style={{ height: "calc(100vh - 120px)" }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-blue-600 rounded-xl flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">AI Store Assistant</h2>
            <p className="text-xs text-gray-500">
              Powered by Llama 3.3 70B · Your store data loaded
            </p>
          </div>
        </div>
        <button
          onClick={() => setMessages([{
            id:        "welcome",
            role:      "assistant",
            content:   "Chat cleared! How can I help you with your store today?",
            timestamp: new Date(),
          }])}
          className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-xl text-sm transition-colors"
        >
          <RefreshCw size={13} />
          Clear
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-2 overflow-x-auto pb-2 shrink-0 scrollbar-hide">
        {QUICK_PROMPTS.map((qp) => {
          const Icon = qp.icon
          return (
            <button
              key={qp.label}
              onClick={() => sendMessage(qp.prompt)}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 text-gray-400 hover:text-white rounded-xl text-xs whitespace-nowrap transition-all disabled:opacity-50"
            >
              <Icon size={12} className="text-blue-400" />
              {qp.label}
            </button>
          )
        })}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 py-4 px-1">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              msg.role === "assistant"
                ? "bg-gradient-to-br from-violet-600 to-blue-600"
                : "bg-gray-700"
            }`}>
              {msg.role === "assistant"
                ? <Bot  size={15} className="text-white" />
                : <User size={15} className="text-white" />
              }
            </div>

            {/* Message bubble */}
            <div className={`max-w-[75%] space-y-2 ${
              msg.role === "user" ? "items-end" : "items-start"
            } flex flex-col`}>
              <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-sm"
                  : "bg-gray-900 border border-gray-800 text-gray-300 rounded-tl-sm"
              }`}>
                {msg.role === "assistant"
                  ? <div className="space-y-0.5">{formatMessage(msg.content)}</div>
                  : msg.content
                }
              </div>

              {/* Action buttons */}
              {msg.actions && msg.actions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {msg.actions.map((action, i) => (
                    <button
                      key={i}
                      onClick={() => handleAction(action)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 hover:border-blue-500/60 text-blue-400 rounded-xl text-xs font-medium transition-all"
                    >
                      <ChevronRight size={11} />
                      {action.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Timestamp */}
              <p className="text-xs text-gray-600 px-1">
                {msg.timestamp.toLocaleTimeString([], {
                  hour:   "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shrink-0">
              <Bot size={15} className="text-white" />
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1 items-center h-5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 pt-3 border-t border-gray-800">
        <div className="flex gap-3">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            placeholder="Ask me anything about your store..."
            disabled={loading}
            className="flex-1 px-4 py-3 bg-gray-900 border border-gray-800 hover:border-gray-700 focus:border-blue-500 rounded-xl text-white placeholder-gray-500 focus:outline-none transition-colors text-sm"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="flex items-center justify-center w-12 h-12 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
          >
            {loading
              ? <Loader2 size={18} className="animate-spin" />
              : <Send size={18} />
            }
          </button>
        </div>
        <p className="text-xs text-gray-600 mt-2 text-center">
          AI has access to your store data · Press Enter to send
        </p>
      </div>

    </div>
  )
}