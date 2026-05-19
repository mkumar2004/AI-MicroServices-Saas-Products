"use client"
import Link from "next/link"
import {
  Ticket,
  MessageSquare,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  ArrowRight,
} from "lucide-react"

const stats = [
  { label: "Open Tickets",     value: "0", icon: Ticket,       color: "text-blue-400",   bg: "bg-blue-500/10"   },
  { label: "In Progress",      value: "0", icon: Clock,        color: "text-yellow-400", bg: "bg-yellow-500/10" },
  { label: "Resolved Today",   value: "0", icon: CheckCircle,  color: "text-green-400",  bg: "bg-green-500/10"  },
  { label: "Urgent",           value: "0", icon: AlertCircle,  color: "text-red-400",    bg: "bg-red-500/10"    },
]

const quickLinks = [
  { label: "Tickets",   desc: "Manage support tickets", href: "/dashboard/desk/tickets", icon: Ticket,       color: "text-blue-400",  bg: "bg-blue-500/10"  },
  { label: "Live Chat", desc: "Real-time customer chat", href: "/dashboard/desk/chat",   icon: MessageSquare, color: "text-green-400", bg: "bg-green-500/10" },
]

export default function DeskPage() {
  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">NexaDesk</h2>
          <p className="text-gray-400 mt-1">Support tickets and live chat</p>
        </div>
        <Link
          href="/dashboard/desk/tickets/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          New Ticket
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}>
                <Icon size={18} className={stat.color} />
              </div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quickLinks.map((link) => {
          const Icon = link.icon
          return (
            <Link
              key={link.href}
              href={link.href}
              className="bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-2xl p-6 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${link.bg} rounded-xl flex items-center justify-center`}>
                    <Icon size={22} className={link.color} />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{link.label}</p>
                    <p className="text-sm text-gray-400">{link.desc}</p>
                  </div>
                </div>
                <ArrowRight size={18} className="text-gray-600 group-hover:text-white transition-colors" />
              </div>
            </Link>
          )
        })}
      </div>

    </div>
  )
}