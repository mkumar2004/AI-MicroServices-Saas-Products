"use client"
import Link from "next/link"
import {
  Users,
  UserPlus,
  DollarSign,
  TrendingUp,
  ArrowRight,
} from "lucide-react"

const stats = [
  { label: "Total Contacts", value: "0", icon: Users,       color: "text-blue-400",   bg: "bg-blue-500/10"   },
  { label: "New This Month", value: "0", icon: UserPlus,    color: "text-green-400",  bg: "bg-green-500/10"  },
  { label: "Open Deals",     value: "0", icon: DollarSign,  color: "text-yellow-400", bg: "bg-yellow-500/10" },
  { label: "Deal Value",     value: "$0", icon: TrendingUp, color: "text-purple-400", bg: "bg-purple-500/10" },
]

const quickLinks = [
  { label: "Contacts",      desc: "Manage your contacts",  href: "/dashboard/crm/contacts", icon: Users,      color: "text-blue-400",  bg: "bg-blue-500/10"  },
  { label: "Deals Pipeline", desc: "Track your deals",     href: "/dashboard/crm/deals",    icon: DollarSign, color: "text-green-400", bg: "bg-green-500/10" },
]

export default function CRMPage() {
  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">NexaCRM</h2>
          <p className="text-gray-400 mt-1">Manage your customers and deals</p>
        </div>
        <Link
          href="/dashboard/crm/contacts/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <UserPlus size={16} />
          Add Contact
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