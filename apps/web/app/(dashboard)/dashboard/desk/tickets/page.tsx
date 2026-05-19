"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { Plus, Ticket } from "lucide-react"
import toast from "react-hot-toast"

interface Ticket {
  id:            string
  ticketNumber:  string
  title:         string
  status:        string
  priority:      string
  category:      string
  customerName:  string
  customerEmail: string
  createdAt:     string
}

const statusColors: Record<string, string> = {
  open:        "bg-blue-500/10 text-blue-400",
  in_progress: "bg-yellow-500/10 text-yellow-400",
  resolved:    "bg-green-500/10 text-green-400",
  closed:      "bg-gray-700 text-gray-400",
}

const priorityColors: Record<string, string> = {
  low:      "bg-gray-700 text-gray-400",
  medium:   "bg-blue-500/10 text-blue-400",
  high:     "bg-orange-500/10 text-orange-400",
  urgent:   "bg-red-500/10 text-red-400",
}

export default function TicketsPage() {
  const { getToken } = useAuth()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState("all")

  const fetchTickets = async () => {
    try {
      const token = await getToken()
      const url   = filter === "all"
        ? "http://localhost:4005/api/desk/tickets"
        : `http://localhost:4005/api/desk/tickets?status=${filter}`

      const res  = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setTickets(data.data)
    } catch {
      toast.error("Failed to load tickets")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTickets() }, [filter])

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Tickets</h2>
          <p className="text-gray-400 mt-1">{tickets.length} tickets total</p>
        </div>
        <Link
          href="/dashboard/desk/tickets/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          New Ticket
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {["all", "open", "in_progress", "resolved", "closed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${
              filter === f
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            {f.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Empty */}
      {!loading && tickets.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <Ticket size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No tickets found</p>
          <Link
            href="/dashboard/desk/tickets/new"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={14} />
            New Ticket
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Ticket</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Customer</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Priority</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Date</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-white">{ticket.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{ticket.ticketNumber}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-300">{ticket.customerName || "—"}</p>
                    <p className="text-xs text-gray-500">{ticket.customerEmail}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityColors[ticket.priority] || "bg-gray-700 text-gray-400"}`}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[ticket.status] || "bg-gray-700 text-gray-400"}`}>
                      {ticket.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-400">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/dashboard/desk/tickets/${ticket.id}`}
                      className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}