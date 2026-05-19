"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { ShoppingCart, TrendingUp, Package, AlertTriangle } from "lucide-react"
import toast from "react-hot-toast"

export default function SalesReportPage() {
  const { getToken } = useAuth()
  const [data,    setData]    = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken()
        const res   = await fetch(
          "http://localhost:4010/api/analytics/sales",
          { headers: { Authorization: `Bearer ${token}` } }
        )
        const json = await res.json()
        if (json.success) setData(json.data)
      } catch {
        toast.error("Failed to load sales report")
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

  const stats = [
    {
      label: "Total Orders",
      value: data.totalOrders.toString(),
      icon:  ShoppingCart,
      color: "text-blue-400",
      bg:    "bg-blue-500/10",
    },
    {
      label: "Total Revenue",
      value: `$${data.totalRevenue.toLocaleString()}`,
      icon:  TrendingUp,
      color: "text-green-400",
      bg:    "bg-green-500/10",
    },
    {
      label: "Avg Order Value",
      value: `$${Math.round(data.avgOrderValue).toLocaleString()}`,
      icon:  TrendingUp,
      color: "text-purple-400",
      bg:    "bg-purple-500/10",
    },
    {
      label: "Low Stock Items",
      value: data.lowStock.length.toString(),
      icon:  AlertTriangle,
      color: "text-red-400",
      bg:    "bg-red-500/10",
    },
  ]

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Sales Report</h2>
        <p className="text-gray-400 mt-1">Store performance and analytics</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
            >
              <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={16} className={stat.color} />
              </div>
              <p className="text-xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Monthly Revenue */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-6">Monthly Revenue</h3>
          {data.monthlyRevenue.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-600">
              <p className="text-sm">No data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data.monthlyRevenue}>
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
                    background:   "#111827",
                    border:       "1px solid #374151",
                    borderRadius: "12px",
                    color:        "#f9fafb",
                  }}
                  formatter={(v: any) => [`$${v}`, "Revenue"]}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: "#10b981", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top Products */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-6">Top Products</h3>
          {data.topProducts.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-600">
              <p className="text-sm">No data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.topProducts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#6b7280", fontSize: 10 }}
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
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

      {/* Low Stock Alert */}
      {data.lowStock.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={18} className="text-yellow-400" />
            <h3 className="font-semibold text-white">Low Stock Alert</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {data.lowStock.map((item: any, i: number) => (
              <div
                key={i}
                className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-3"
              >
                <p className="text-sm font-medium text-white">{item.name}</p>
                <p className="text-xs text-yellow-400 mt-1">
                  Stock: {item.stock}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Order Status */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="font-semibold text-white mb-4">Orders by Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(data.ordersByStatus).map(([status, count]: any) => (
            <div
              key={status}
              className="bg-gray-800 rounded-xl p-4 text-center"
            >
              <p className="text-2xl font-bold text-white">{count}</p>
              <p className="text-xs text-gray-500 mt-1 capitalize">{status}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}