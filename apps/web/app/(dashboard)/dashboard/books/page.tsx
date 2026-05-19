"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  FileText,
  Receipt,
  ArrowRight,
} from "lucide-react"
import toast from "react-hot-toast"

interface Summary {
  totalRevenue:      number
  totalPending:      number
  totalExpenses:     number
  netProfit:         number
  totalInvoices:     number
  paidInvoices:      number
  draftInvoices:     number
  totalExpenseCount: number
}

export default function BooksPage() {
  const { getToken } = useAuth()
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken()
        const res   = await fetch("http://localhost:4006/api/books/summary", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data.success) setSummary(data.data)
      } catch {
        toast.error("Failed to load summary")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const stats = [
    {
      label: "Total Revenue",
      value: `$${summary?.totalRevenue.toLocaleString() || 0}`,
      icon:  TrendingUp,
      color: "text-green-400",
      bg:    "bg-green-500/10",
    },
    {
      label: "Pending",
      value: `$${summary?.totalPending.toLocaleString() || 0}`,
      icon:  Clock,
      color: "text-yellow-400",
      bg:    "bg-yellow-500/10",
    },
    {
      label: "Total Expenses",
      value: `$${summary?.totalExpenses.toLocaleString() || 0}`,
      icon:  TrendingDown,
      color: "text-red-400",
      bg:    "bg-red-500/10",
    },
    {
      label: "Net Profit",
      value: `$${summary?.netProfit.toLocaleString() || 0}`,
      icon:  DollarSign,
      color: "text-blue-400",
      bg:    "bg-blue-500/10",
    },
  ]

  const quickLinks = [
    {
      label: "Invoices",
      desc:  `${summary?.totalInvoices || 0} total invoices`,
      href:  "/dashboard/books/invoices",
      icon:  FileText,
      color: "text-blue-400",
      bg:    "bg-blue-500/10",
    },
    {
      label: "Expenses",
      desc:  `${summary?.totalExpenseCount || 0} total expenses`,
      href:  "/dashboard/books/expenses",
      icon:  Receipt,
      color: "text-red-400",
      bg:    "bg-red-500/10",
    },
  ]

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">NexaBooks</h2>
          <p className="text-gray-400 mt-1">Accounting and invoicing</p>
        </div>
        <Link
          href="/dashboard/books/invoices/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          New Invoice
        </Link>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : (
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
      )}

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