"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { Plus, DollarSign } from "lucide-react"
import toast from "react-hot-toast"

interface Deal {
  id:    string
  title: string
  value: number
  stage: string
  contactId: string
}

const stages = [
  { id: "lead",       label: "Lead",        color: "border-blue-500/30   bg-blue-500/5"   },
  { id: "qualified",  label: "Qualified",   color: "border-yellow-500/30 bg-yellow-500/5" },
  { id: "proposal",   label: "Proposal",    color: "border-purple-500/30 bg-purple-500/5" },
  { id: "negotiation",label: "Negotiation", color: "border-orange-500/30 bg-orange-500/5" },
  { id: "won",        label: "Won",         color: "border-green-500/30  bg-green-500/5"  },
  { id: "lost",       label: "Lost",        color: "border-red-500/30    bg-red-500/5"    },
]

export default function DealsPage() {
  const { getToken } = useAuth()
  const [deals,   setDeals]   = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: "", value: "", stage: "lead" })

  const fetchDeals = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4000/api/crm/deals", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setDeals(data.data)
    } catch {
      toast.error("Failed to load deals")
    } finally {
      setLoading(false)
    }
  }

  const createDeal = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4000/api/crm/deals", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      toast.success("Deal created!")
      setShowForm(false)
      setForm({ title: "", value: "", stage: "lead" })
      fetchDeals()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  useEffect(() => { fetchDeals() }, [])

  const getDealsByStage = (stageId: string) =>
    deals.filter((d) => d.stage === stageId)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Deals Pipeline</h2>
          <p className="text-gray-400 mt-1">{deals.length} deals total</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          Add Deal
        </button>
      </div>

      {/* Add Deal Form */}
      {showForm && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4">New Deal</h3>
          <form onSubmit={createDeal} className="flex gap-3 flex-wrap">
            <input
              required
              placeholder="Deal title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="flex-1 min-w-48 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
            <input
              type="number"
              placeholder="Value $"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              className="w-36 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
            <select
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value })}
              className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
            >
              {stages.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-colors"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Kanban Board */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 overflow-x-auto">
        {stages.map((stage) => {
          const stageDeals = getDealsByStage(stage.id)
          const stageTotal = stageDeals.reduce((sum, d) => sum + d.value, 0)
          return (
            <div
              key={stage.id}
              className={`border rounded-2xl p-4 min-h-64 ${stage.color}`}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-white">{stage.label}</p>
                <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">
                  {stageDeals.length}
                </span>
              </div>
              {stageTotal > 0 && (
                <p className="text-xs text-gray-500 mb-3">${stageTotal.toLocaleString()}</p>
              )}
              <div className="space-y-2">
                {stageDeals.map((deal) => (
                  <div
                    key={deal.id}
                    className="bg-gray-900 border border-gray-800 rounded-xl p-3"
                  >
                    <p className="text-sm font-medium text-white">{deal.title}</p>
                    {deal.value > 0 && (
                      <div className="flex items-center gap-1 mt-1.5">
                        <DollarSign size={11} className="text-green-400" />
                        <p className="text-xs text-green-400">{deal.value.toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

    </div>
  )
}