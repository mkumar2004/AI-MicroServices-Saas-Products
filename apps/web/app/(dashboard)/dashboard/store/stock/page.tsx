"use client"
import { useEffect, useState } from "react"
import { useAuth }             from "@/context/AuthContext"
import {
  Package, AlertTriangle, XCircle,
  CheckCircle, TrendingDown, Mail,
  Edit2, Save, X, RefreshCw,
  BarChart3, Loader2, Bell,
} from "lucide-react"
import toast from "react-hot-toast"

interface Product {
  id:    string
  name:  string
  stock: number
  price: number
  sku?:  string
  category?: string
  images?:   string[]
}

interface StockStats {
  total:       number
  outOfStock:  number
  lowStock:    number
  healthy:     number
  totalValue:  number
  healthScore: number
}

export default function StockPage() {
  const { getToken } = useAuth()

  const [products,   setProducts]   = useState<Product[]>([])
  const [stats,      setStats]      = useState<StockStats | null>(null)
  const [loading,    setLoading]    = useState(true)
  const [editing,    setEditing]    = useState<string | null>(null)
  const [editValue,  setEditValue]  = useState("")
  const [editReason, setEditReason] = useState("")
  const [filter,     setFilter]     = useState("all")
  const [sending,    setSending]    = useState(false)
  const [alertEmail, setAlertEmail] = useState("")
  const [showEmail,  setShowEmail]  = useState(false)
  const [logs,       setLogs]       = useState<any[]>([])
  const [showLogs,   setShowLogs]   = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const token = await getToken()
      const [productsRes, statsRes, logsRes] = await Promise.all([
        fetch("http://localhost:4002/api/store/stock", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:4002/api/store/stock/stats", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:4002/api/store/stock/logs", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      const productsData = await productsRes.json()
      const statsData    = await statsRes.json()
      const logsData     = await logsRes.json()

      if (productsData.success) setProducts(productsData.data)
      if (statsData.success)    setStats(statsData.data)
      if (logsData.success)     setLogs(logsData.data)
    } catch {
      toast.error("Failed to load stock data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  // ─── Update stock ──────────────────────────
  const updateStock = async (productId: string) => {
    if (!editValue) { toast.error("Enter stock value"); return }
    try {
      const token = await getToken()
      const res   = await fetch(
        `http://localhost:4002/api/store/stock/${productId}`,
        {
          method:  "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify({
            stock:  Number(editValue),
            reason: editReason || "Manual update",
          }),
        }
      )
      const data = await res.json()
      if (!data.success) throw new Error(data.error)

      toast.success(`Stock updated!`)
      setEditing(null)
      setEditValue("")
      setEditReason("")
      fetchData()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  // ─── Send monthly report ───────────────────
  const sendMonthlyReport = async () => {
    if (!alertEmail) { toast.error("Enter email address"); return }
    setSending(true)
    try {
      const token = await getToken()
      const res   = await fetch(
        "http://localhost:4002/api/store/stock/report/monthly",
        {
          method:  "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify({ email: alertEmail }),
        }
      )
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      toast.success("Monthly report sent! 📊")
      setShowEmail(false)
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setSending(false)
    }
  }

  // ─── Send test alert ───────────────────────
  const sendTestAlert = async () => {
    if (!alertEmail) { toast.error("Enter email address"); return }
    setSending(true)
    try {
      const token = await getToken()
      const res   = await fetch(
        "http://localhost:4002/api/store/stock/alert/test",
        {
          method:  "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify({ email: alertEmail }),
        }
      )
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      toast.success("Test alert sent! Check your inbox ✅")
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setSending(false)
    }
  }

  // ─── Filter products ───────────────────────
  const filteredProducts = products.filter((p) => {
    if (filter === "out")     return p.stock === 0
    if (filter === "low")     return p.stock > 0 && p.stock <= 10
    if (filter === "healthy") return p.stock > 10
    return true
  })

  const getStockStatus = (stock: number) => {
    if (stock === 0)  return { label: "Out of Stock", color: "text-red-400",    bg: "bg-red-500/10",    border: "border-red-500/20"    }
    if (stock <= 5)   return { label: "Critical",     color: "text-red-400",    bg: "bg-red-500/10",    border: "border-red-500/20"    }
    if (stock <= 10)  return { label: "Low Stock",    color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" }
    if (stock <= 50)  return { label: "Moderate",     color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20"   }
    return               { label: "Healthy",       color: "text-green-400",  bg: "bg-green-500/10",  border: "border-green-500/20"  }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={24} className="animate-spin text-gray-500" />
    </div>
  )

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Stock Management</h2>
          <p className="text-gray-400 mt-1">Monitor and update product inventory</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-sm transition-colors"
          >
            <BarChart3 size={14} />
            {showLogs ? "Hide" : "Show"} Logs
          </button>
          <button
            onClick={() => setShowEmail(!showEmail)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Mail size={14} />
            Email Reports
          </button>
          <button
            onClick={fetchData}
            className="p-2 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-xl transition-colors"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>
      
      {/* Email Reports Panel */}
      {showEmail && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Bell size={16} className="text-blue-400" />
            Stock Alert Emails
          </h3>
          <div className="flex gap-3">
            <input
              value={alertEmail}
              onChange={(e) => setAlertEmail(e.target.value)}
              placeholder="your@email.com"
              type="email"
              className="flex-1 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
            />
            <button
              onClick={sendTestAlert}
              disabled={sending}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
            >
              {sending ? <Loader2 size={14} className="animate-spin" /> : <Bell size={14} />}
              Test Alert
            </button>
            <button
              onClick={sendMonthlyReport}
              disabled={sending}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
            >
              {sending ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
              Send Report
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3 text-xs text-gray-500">
            <div className="bg-gray-800 rounded-xl p-3">
              <p className="text-yellow-400 font-medium mb-1">⚠️ Low Stock Alert</p>
              <p>Sent automatically when stock drops below 10 units</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <p className="text-red-400 font-medium mb-1">🚨 Out of Stock Alert</p>
              <p>Sent automatically when stock reaches 0</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <p className="text-blue-400 font-medium mb-1">📊 Monthly Report</p>
              <p>Full inventory summary sent on demand or monthly</p>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: "Total Products", value: stats.total,               icon: Package,       color: "text-blue-400",   bg: "bg-blue-500/10"   },
            { label: "Out of Stock",   value: stats.outOfStock,           icon: XCircle,       color: "text-red-400",    bg: "bg-red-500/10"    },
            { label: "Low Stock",      value: stats.lowStock,             icon: AlertTriangle, color: "text-yellow-400", bg: "bg-yellow-500/10" },
            { label: "Healthy",        value: stats.healthy,              icon: CheckCircle,   color: "text-green-400",  bg: "bg-green-500/10"  },
            { label: "Health Score",   value: `${stats.healthScore}%`,    icon: TrendingDown,  color: "text-purple-400", bg: "bg-purple-500/10" },
          ].map((s) => {
            const Icon = s.icon
            return (
              <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
                <div className={`w-8 h-8 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon size={15} className={s.color} />
                </div>
                <p className="text-xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Health bar */}
      {stats && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-white">Inventory Health</p>
            <p className="text-sm font-bold text-white">{stats.healthScore}%</p>
          </div>
          <div className="h-3 bg-gray-800 rounded-full overflow-hidden flex gap-0.5">
            {stats.healthy > 0 && (
              <div
                className="h-full bg-green-500 rounded-full transition-all"
                style={{ width: `${(stats.healthy / stats.total) * 100}%` }}
              />
            )}
            {stats.lowStock > 0 && (
              <div
                className="h-full bg-yellow-500 transition-all"
                style={{ width: `${(stats.lowStock / stats.total) * 100}%` }}
              />
            )}
            {stats.outOfStock > 0 && (
              <div
                className="h-full bg-red-500 rounded-full transition-all"
                style={{ width: `${(stats.outOfStock / stats.total) * 100}%` }}
              />
            )}
          </div>
          <div className="flex gap-4 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><div className="w-2 h-2 bg-green-500 rounded-full" />Healthy</span>
            <span className="flex items-center gap-1"><div className="w-2 h-2 bg-yellow-500 rounded-full" />Low</span>
            <span className="flex items-center gap-1"><div className="w-2 h-2 bg-red-500 rounded-full" />Out of Stock</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2">
        {[
          { value: "all",     label: "All Products",  count: products.length                                      },
          { value: "out",     label: "Out of Stock",  count: products.filter((p) => p.stock === 0).length         },
          { value: "low",     label: "Low Stock",     count: products.filter((p) => p.stock > 0 && p.stock <= 10).length },
          { value: "healthy", label: "Healthy",       count: products.filter((p) => p.stock > 10).length          },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              filter === f.value
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            {f.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${
              filter === f.value ? "bg-blue-500" : "bg-gray-700"
            }`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Products Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-16 text-center">
            <Package size={40} className="text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400">No products found</p>
            <p className="text-gray-600 text-sm mt-1">
              Add products first from the Products page
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                {["Product", "Category", "Current Stock", "Status", "Value", "Actions"].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredProducts.map((product) => {
                const status    = getStockStatus(product.stock)
                const isEditing = editing === product.id

                return (
                  <tr key={product.id} className="hover:bg-gray-800/30 transition-colors">

                    {/* Product */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-800 rounded-xl overflow-hidden flex items-center justify-center">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package size={16} className="text-gray-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white truncate max-w-40">
                            {product.name}
                          </p>
                          {product.sku && (
                            <p className="text-xs text-gray-500 font-mono">
                              SKU: {product.sku}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-4 py-4">
                      <p className="text-sm text-gray-400">
                        {product.category || "—"}
                      </p>
                    </td>

                    {/* Stock */}
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <div className="space-y-2">
                          <input
                            type="number"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            min="0"
                            autoFocus
                            className="w-24 px-3 py-1.5 bg-gray-800 border border-blue-500 rounded-lg text-white text-sm focus:outline-none"
                          />
                          <input
                            value={editReason}
                            onChange={(e) => setEditReason(e.target.value)}
                            placeholder="Reason (optional)"
                            className="w-36 px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-xs focus:outline-none"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold text-white">
                            {product.stock}
                          </span>
                          <span className="text-xs text-gray-500">units</span>
                        </div>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-4">
                      <span className={`
                        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                        border ${status.bg} ${status.color} ${status.border}
                      `}>
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          product.stock === 0 ? "bg-red-400"
                          : product.stock <= 10 ? "bg-yellow-400 animate-pulse"
                          : "bg-green-400"
                        }`} />
                        {status.label}
                      </span>
                    </td>

                    {/* Value */}
                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-white">
                        ${((product.stock || 0) * (product.price || 0)).toLocaleString()}
                      </p>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateStock(product.id)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-medium transition-colors"
                          >
                            <Save size={12} />
                            Save
                          </button>
                          <button
                            onClick={() => { setEditing(null); setEditValue("") }}
                            className="p-1.5 text-gray-500 hover:text-white rounded-lg transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditing(product.id)
                            setEditValue(String(product.stock))
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs font-medium transition-colors"
                        >
                          <Edit2 size={12} />
                          Update
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Stock Logs */}
      {showLogs && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-gray-800">
            <h3 className="font-semibold text-white">Stock Change History</h3>
          </div>
          {logs.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">
              No stock changes yet
            </div>
          ) : (
            <div className="divide-y divide-gray-800">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      log.difference > 0
                        ? "bg-green-500/10"
                        : "bg-red-500/10"
                    }`}>
                      <span className={`text-sm font-bold ${
                        log.difference > 0 ? "text-green-400" : "text-red-400"
                      }`}>
                        {log.difference > 0 ? "+" : ""}{log.difference}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {log.productName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {log.reason} · {log.oldStock} → {log.newStock}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600">
                    {new Date(log.updatedAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  )
}