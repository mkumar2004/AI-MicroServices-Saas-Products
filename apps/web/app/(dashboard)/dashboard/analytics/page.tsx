"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Ticket,
  Package,
  UserCircle,
} from "lucide-react"
import toast from "react-hot-toast"

const COLORS = ["#3b82f6","#8b5cf6","#06b6d4","#10b981","#f59e0b","#ef4444"]

export default function AnalyticsPage() {
  const { getToken }  = useAuth()
  const [data,    setData]    = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken()
        const res   = await fetch(
          "http://localhost:4000/api/analytics/overview",
          { headers: { Authorization: `Bearer ${token}` } }
        )
        const json = await res.json()
        if (json.success) setData(json.data)
      } catch {
        toast.error("Failed to load analytics")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (!data) return null

  const { summary, charts } = data

  const summaryCards = [
    {
      label: "Total Revenue",
      value: `$${summary.totalRevenue.toLocaleString()}`,
      icon:  TrendingUp,
      color: "text-green-400",
      bg:    "bg-green-500/10",
    },
    {
      label: "Total Expenses",
      value: `$${summary.totalExpenses.toLocaleString()}`,
      icon:  TrendingDown,
      color: "text-red-400",
      bg:    "bg-red-500/10",
    },
    {
      label: "Net Profit",
      value: `$${summary.netProfit.toLocaleString()}`,
      icon:  DollarSign,
      color: "text-blue-400",
      bg:    "bg-blue-500/10",
    },
    {
      label: "Total Orders",
      value: summary.totalOrders.toString(),
      icon:  ShoppingCart,
      color: "text-purple-400",
      bg:    "bg-purple-500/10",
    },
    {
      label: "Total Contacts",
      value: summary.totalContacts.toString(),
      icon:  Users,
      color: "text-cyan-400",
      bg:    "bg-cyan-500/10",
    },
    {
      label: "Open Tickets",
      value: summary.openTickets.toString(),
      icon:  Ticket,
      color: "text-yellow-400",
      bg:    "bg-yellow-500/10",
    },
    {
      label: "Products",
      value: summary.totalProducts.toString(),
      icon:  Package,
      color: "text-orange-400",
      bg:    "bg-orange-500/10",
    },
    {
      label: "Employees",
      value: summary.totalEmployees.toString(),
      icon:  UserCircle,
      color: "text-pink-400",
      bg:    "bg-pink-500/10",
    },
  ]

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">NexaAnalytics</h2>
        <p className="text-gray-400 mt-1">Business performance overview</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
            >
              <div className={`w-9 h-9 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={16} className={card.color} />
              </div>
              <p className="text-xl font-bold text-white">{card.value}</p>
              <p className="text-xs text-gray-500 mt-1">{card.label}</p>
            </div>
          )
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Monthly Revenue */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-6">
            Monthly Revenue (Last 6 Months)
          </h3>
          {charts.monthlyRevenue.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-600">
              <p className="text-sm">No data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={charts.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#6b7280", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#6b7280", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border:     "1px solid #374151",
                    borderRadius:"12px",
                    color:      "#f9fafb",
                  }}
                  formatter={(v: any) => [`$${v}`, "Revenue"]}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: "#3b82f6", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Deal Stages */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-6">Deal Pipeline</h3>
          {Object.values(charts.dealStages).every((v) => v === 0) ? (
            <div className="flex items-center justify-center h-48 text-gray-600">
              <p className="text-sm">No deals yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={Object.entries(charts.dealStages).map(
                  ([name, value]) => ({ name, value })
                )}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#6b7280", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#6b7280", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background:   "#111827",
                    border:       "1px solid #374151",
                    borderRadius: "12px",
                    color:        "#f9fafb",
                  }}
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Order Status */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-6">Order Status</h3>
          {Object.values(charts.orderStatus).every((v) => v === 0) ? (
            <div className="flex items-center justify-center h-48 text-gray-600">
              <p className="text-sm">No orders yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={Object.entries(charts.orderStatus).map(
                    ([name, value]) => ({ name, value })
                  )}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {Object.keys(charts.orderStatus).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background:   "#111827",
                    border:       "1px solid #374151",
                    borderRadius: "12px",
                    color:        "#f9fafb",
                  }}
                />
                <Legend
                  formatter={(v) => (
                    <span style={{ color: "#9ca3af", fontSize: "12px" }}>{v}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Ticket Status */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-6">Ticket Status</h3>
          {Object.values(charts.ticketStatus).every((v) => v === 0) ? (
            <div className="flex items-center justify-center h-48 text-gray-600">
              <p className="text-sm">No tickets yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={Object.entries(charts.ticketStatus).map(
                    ([name, value]) => ({ name, value })
                  )}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {Object.keys(charts.ticketStatus).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background:   "#111827",
                    border:       "1px solid #374151",
                    borderRadius: "12px",
                    color:        "#f9fafb",
                  }}
                />
                <Legend
                  formatter={(v) => (
                    <span style={{ color: "#9ca3af", fontSize: "12px" }}>{v}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Expense by Category */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-6">Expenses by Category</h3>
          {charts.expenseByCategory.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-600">
              <p className="text-sm">No expenses yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={charts.expenseByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {charts.expenseByCategory.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background:   "#111827",
                    border:       "1px solid #374151",
                    borderRadius: "12px",
                    color:        "#f9fafb",
                  }}
                  formatter={(v: any) => [`$${v}`, "Amount"]}
                />
                <Legend
                  formatter={(v) => (
                    <span style={{ color: "#9ca3af", fontSize: "12px" }}>{v}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Financial Summary */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4">Financial Summary</h3>
          <div className="space-y-3">
            {[
              { label: "Total Revenue",   value: `$${summary.totalRevenue.toLocaleString()}`,   color: "text-green-400" },
              { label: "Total Expenses",  value: `$${summary.totalExpenses.toLocaleString()}`,  color: "text-red-400"   },
              { label: "Net Profit",      value: `$${summary.netProfit.toLocaleString()}`,      color: summary.netProfit >= 0 ? "text-green-400" : "text-red-400" },
              { label: "Order Value",     value: `$${summary.totalOrderValue.toLocaleString()}`,color: "text-blue-400"  },
              { label: "Won Deals",       value: `$${summary.wonDeals.toLocaleString()}`,       color: "text-purple-400"},
              { label: "Total Invoices",  value: summary.totalInvoices.toString(),              color: "text-gray-300"  },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0"
              >
                <p className="text-sm text-gray-400">{item.label}</p>
                <p className={`font-semibold text-sm ${item.color}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Business Overview */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4">Business Overview</h3>
          <div className="space-y-3">
            {[
              { label: "Total Products",  value: summary.totalProducts,  color: "text-blue-400"   },
              { label: "Total Orders",    value: summary.totalOrders,    color: "text-purple-400" },
              { label: "Total Contacts",  value: summary.totalContacts,  color: "text-cyan-400"   },
              { label: "Total Deals",     value: summary.totalDeals,     color: "text-green-400"  },
              { label: "Open Tickets",    value: summary.openTickets,    color: "text-yellow-400" },
              { label: "Total Employees", value: summary.totalEmployees, color: "text-pink-400"   },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0"
              >
                <p className="text-sm text-gray-400">{item.label}</p>
                <p className={`font-bold text-lg ${item.color}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  )
}