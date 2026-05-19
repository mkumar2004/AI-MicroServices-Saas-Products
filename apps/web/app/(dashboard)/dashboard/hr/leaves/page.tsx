"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { Calendar, Plus, Check, X } from "lucide-react"
import toast from "react-hot-toast"

interface Leave {
  id:           string
  employeeName: string
  leaveType:    string
  startDate:    string
  endDate:      string
  days:         number
  reason:       string
  status:       string
}

const statusColors: Record<string, string> = {
  pending:  "bg-yellow-500/10 text-yellow-400",
  approved: "bg-green-500/10 text-green-400",
  rejected: "bg-red-500/10 text-red-400",
}

export default function LeavesPage() {
  const { getToken } = useAuth()
  const [leaves,  setLeaves]  = useState<Leave[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    employeeId:   "",
    employeeName: "",
    leaveType:    "casual",
    startDate:    "",
    endDate:      "",
    reason:       "",
  })

  const fetchLeaves = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4007/api/hr/leaves", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setLeaves(data.data)
    } catch {
      toast.error("Failed to load leaves")
    } finally {
      setLoading(false)
    }
  }

  const applyLeave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4007/api/hr/leaves", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      toast.success("Leave applied!")
      setShowForm(false)
      fetchLeaves()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const updateStatus = async (id: string, status: string) => {
    try {
      const token = await getToken()
      await fetch(`http://localhost:4007/api/hr/leaves/${id}/status`, {
        method:  "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      })
      toast.success(`Leave ${status}`)
      fetchLeaves()
    } catch {
      toast.error("Failed to update")
    }
  }

  useEffect(() => { fetchLeaves() }, [])

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Leave Management</h2>
          <p className="text-gray-400 mt-1">{leaves.length} leave requests</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          Apply Leave
        </button>
      </div>

      {/* Apply Form */}
      {showForm && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4">Apply for Leave</h3>
          <form onSubmit={applyLeave} className="grid grid-cols-2 gap-4">
            <input
              required
              placeholder="Employee ID"
              value={form.employeeId}
              onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
            />
            <input
              required
              placeholder="Employee Name"
              value={form.employeeName}
              onChange={(e) => setForm({ ...form, employeeName: e.target.value })}
              className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
            />
            <select
              value={form.leaveType}
              onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
              className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
            >
              <option value="casual">Casual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="annual">Annual Leave</option>
              <option value="maternity">Maternity Leave</option>
              <option value="unpaid">Unpaid Leave</option>
            </select>
            <input
              required
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
            />
            <input
              required
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
            />
            <input
              required
              placeholder="Reason"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
            />
            <div className="col-span-2 flex gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
              >
                Submit
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-sm font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Leaves Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : leaves.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <Calendar size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No leave requests</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Employee</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Type</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Dates</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Days</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {leaves.map((leave) => (
                <tr key={leave.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-white">{leave.employeeName}</p>
                    <p className="text-xs text-gray-500">{leave.reason}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-300 capitalize">{leave.leaveType}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-400">
                      {leave.startDate} → {leave.endDate}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-white">{leave.days} days</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[leave.status] || "bg-gray-700 text-gray-400"}`}>
                      {leave.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {leave.status === "pending" && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateStatus(leave.id, "approved")}
                          className="p-1.5 text-gray-400 hover:text-green-400 hover:bg-green-500/10 rounded-lg transition-colors"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          onClick={() => updateStatus(leave.id, "rejected")}
                          className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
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