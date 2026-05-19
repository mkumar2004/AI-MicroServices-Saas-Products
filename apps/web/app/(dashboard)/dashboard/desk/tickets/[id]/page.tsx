"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Send } from "lucide-react"
import toast from "react-hot-toast"

interface Reply {
  id:          string
  message:     string
  authorEmail: string
  isInternal:  boolean
  createdAt:   string
}

interface Ticket {
  id:            string
  ticketNumber:  string
  title:         string
  description:   string
  status:        string
  priority:      string
  customerName:  string
  customerEmail: string
  createdAt:     string
  replies:       Reply[]
}

const statusColors: Record<string, string> = {
  open:        "bg-blue-500/10 text-blue-400",
  in_progress: "bg-yellow-500/10 text-yellow-400",
  resolved:    "bg-green-500/10 text-green-400",
  closed:      "bg-gray-700 text-gray-400",
}

export default function TicketDetailPage() {
  const { id }       = useParams()
  const router       = useRouter()
  const { getToken } = useAuth()
  const [ticket,  setTicket]  = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(true)
  const [reply,   setReply]   = useState("")
  const [sending, setSending] = useState(false)

  const fetchTicket = async () => {
    try {
      const token = await getToken()
      const res   = await fetch(`http://localhost:4005/api/desk/tickets/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setTicket(data.data)
    } catch {
      toast.error("Failed to load ticket")
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (status: string) => {
    try {
      const token = await getToken()
      await fetch(`http://localhost:4005/api/desk/tickets/${id}/status`, {
        method:  "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      })
      toast.success("Status updated")
      fetchTicket()
    } catch {
      toast.error("Failed to update status")
    }
  }

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reply.trim()) return
    setSending(true)
    try {
      const token = await getToken()
      await fetch(`http://localhost:4005/api/desk/tickets/${id}/reply`, {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({ message: reply }),
      })
      toast.success("Reply sent")
      setReply("")
      fetchTicket()
    } catch {
      toast.error("Failed to send reply")
    } finally {
      setSending(false)
    }
  }

  useEffect(() => { fetchTicket() }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (!ticket) return null

  return (
    <div className="max-w-3xl space-y-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/desk/tickets"
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">{ticket.title}</h2>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[ticket.status]}`}>
              {ticket.status.replace("_", " ")}
            </span>
          </div>
          <p className="text-gray-500 text-sm mt-0.5">{ticket.ticketNumber}</p>
        </div>
      </div>

      {/* Ticket Info */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Customer</p>
            <p className="text-white font-medium mt-0.5">{ticket.customerName || "—"}</p>
            <p className="text-gray-400">{ticket.customerEmail}</p>
          </div>
          <div>
            <p className="text-gray-500">Priority</p>
            <p className="text-white font-medium mt-0.5 capitalize">{ticket.priority}</p>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-4">
          <p className="text-gray-500 text-sm mb-2">Description</p>
          <p className="text-gray-300">{ticket.description}</p>
        </div>

        {/* Status Actions */}
        <div className="border-t border-gray-800 pt-4">
          <p className="text-gray-500 text-sm mb-2">Update Status</p>
          <div className="flex gap-2">
            {["open", "in_progress", "resolved", "closed"].map((s) => (
              <button
                key={s}
                onClick={() => updateStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${
                  ticket.status === s
                    ? "bg-blue-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:text-white"
                }`}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Replies */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold text-white">
          Replies ({ticket.replies?.length || 0})
        </h3>

        {ticket.replies?.length === 0 ? (
          <p className="text-gray-500 text-sm">No replies yet</p>
        ) : (
          <div className="space-y-3">
            {ticket.replies?.map((r) => (
              <div
                key={r.id}
                className={`p-4 rounded-xl border ${
                  r.isInternal
                    ? "bg-yellow-500/5 border-yellow-500/20"
                    : "bg-gray-800 border-gray-700"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-300">{r.authorEmail}</p>
                  <p className="text-xs text-gray-600">
                    {new Date(r.createdAt).toLocaleString()}
                  </p>
                </div>
                <p className="text-gray-300 text-sm">{r.message}</p>
              </div>
            ))}
          </div>
        )}

        {/* Reply Form */}
        <form onSubmit={sendReply} className="border-t border-gray-800 pt-4">
          <textarea
            rows={3}
            placeholder="Write a reply..."
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none mb-3"
          />
          <button
            type="submit"
            disabled={sending || !reply.trim()}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-xl transition-colors"
          >
            <Send size={15} />
            {sending ? "Sending..." : "Send Reply"}
          </button>
        </form>
      </div>

    </div>
  )
}