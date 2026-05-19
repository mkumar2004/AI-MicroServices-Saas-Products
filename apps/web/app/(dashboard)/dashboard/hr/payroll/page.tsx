"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { DollarSign, Play, Check } from "lucide-react"
import toast from "react-hot-toast"

interface Payslip {
  id:             string
  employeeName:   string
  department:     string
  position:       string
  month:          string
  year:           string
  basicSalary:    number
  grossSalary:    number
  totalDeductions:number
  netSalary:      number
  status:         string
}

export default function PayrollPage() {
  const { getToken } = useAuth()
  const [payslips,  setPayslips]  = useState<Payslip[]>([])
  const [loading,   setLoading]   = useState(true)
  const [generating,setGenerating]= useState(false)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year,  setYear]  = useState(new Date().getFullYear())

  const fetchPayroll = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4007/api/hr/payroll", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setPayslips(data.data)
    } catch {
      toast.error("Failed to load payroll")
    } finally {
      setLoading(false)
    }
  }

  const generatePayroll = async () => {
    setGenerating(true)
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4007/api/hr/payroll/generate", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({ month: month.toString(), year: year.toString() }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      toast.success(`Generated ${data.data.length} payslips!`)
      fetchPayroll()
    } catch (error: any) {
      toast.error(error.message || "Failed to generate payroll")
    } finally {
      setGenerating(false)
    }
  }

  const markPaid = async (id: string) => {
    try {
      const token = await getToken()
      await fetch(`http://localhost:4007/api/hr/payroll/${id}/pay`, {
        method:  "PUT",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Marked as paid")
      fetchPayroll()
    } catch {
      toast.error("Failed to update")
    }
  }

  useEffect(() => { fetchPayroll() }, [])

  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ]

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Payroll</h2>
          <p className="text-gray-400 mt-1">Generate and manage payslips</p>
        </div>

        {/* Generate Controls */}
        <div className="flex items-center gap-3">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm focus:outline-none"
          >
            {months.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm focus:outline-none"
          >
            {[2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button
            onClick={generatePayroll}
            disabled={generating}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-medium transition-colors text-sm"
          >
            <Play size={14} />
            {generating ? "Generating..." : "Generate Payroll"}
          </button>
        </div>
      </div>

      {/* Payslips */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : payslips.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <DollarSign size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No payslips generated yet</p>
          <p className="text-gray-600 text-sm mt-1">Select month and click Generate Payroll</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Employee</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Period</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Gross</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Deductions</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Net Pay</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {payslips.map((p) => (
                <tr key={p.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-white">{p.employeeName}</p>
                    <p className="text-xs text-gray-500">{p.department}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-400">
                      {months[Number(p.month) - 1]} {p.year}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-white">${p.grossSalary.toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-red-400">${p.totalDeductions.toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-green-400">${p.netSalary.toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      p.status === "paid"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-yellow-500/10 text-yellow-400"
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {p.status !== "paid" && (
                      <button
                        onClick={() => markPaid(p.id)}
                        className="flex items-center gap-1.5 text-xs text-green-400 hover:text-green-300 transition-colors"
                      >
                        <Check size={12} />
                        Mark Paid
                      </button>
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