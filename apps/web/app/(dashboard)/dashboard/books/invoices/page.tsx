"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { Plus, FileText } from "lucide-react"
import toast from "react-hot-toast"

interface Invoice {
  id:            string
  invoiceNumber: string
  clientName:    string
  clientEmail:   string
  total:         number
  status:        string
  dueDate:       string
  createdAt:     string
}

const statusColors: Record<string, string> = {
  draft:    "bg-gray-700 text-gray-400",
  sent:     "bg-blue-500/10 text-blue-400",
  paid:     "bg-green-500/10 text-green-400",
  overdue:  "bg-red-500/10 text-red-400",
  cancelled:"bg-gray-700 text-gray-500",
}

export default function InvoicesPage() {
  const { getToken } = useAuth()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading,  setLoading]  = useState(true)

  const fetchInvoices = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4006/api/books/invoices", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setInvoices(data.data)
    } catch {
      toast.error("Failed to load invoices")
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id: string, status: string) => {
    try {
      const token = await getToken()
      await fetch(`http://localhost:4006/api/books/invoices/${id}/status`, {
        method:  "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      })
      toast.success("Status updated")
      fetchInvoices()
    } catch {
      toast.error("Failed to update status")
    }
  }

  useEffect(() => { fetchInvoices() }, [])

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
          <h2 className="text-2xl font-bold text-white">Invoices</h2>
          <p className="text-gray-400 mt-1">{invoices.length} invoices total</p>
        </div>
        <Link
          href="/dashboard/books/invoices/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          New Invoice
        </Link>
      </div>

      {/* Empty */}
      {invoices.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <FileText size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No invoices yet</p>
          <Link
            href="/dashboard/books/invoices/new"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={14} />
            New Invoice
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Invoice</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Client</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Amount</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Due Date</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-white">{invoice.invoiceNumber}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(invoice.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-white">{invoice.clientName}</p>
                    <p className="text-xs text-gray-500">{invoice.clientEmail}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-white">${invoice.total.toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-400">
                      {invoice.dueDate || "—"}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[invoice.status] || "bg-gray-700 text-gray-400"}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={invoice.status}
                      onChange={(e) => updateStatus(invoice.id, e.target.value)}
                      className="text-xs bg-gray-800 border border-gray-700 text-gray-300 rounded-lg px-2 py-1 focus:outline-none"
                    >
                      <option value="draft">Draft</option>
                      <option value="sent">Sent</option>
                      <option value="paid">Paid</option>
                      <option value="overdue">Overdue</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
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