"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { Plus, Receipt, Trash2 } from "lucide-react"
import toast from "react-hot-toast"

interface Expense {
  id:        string
  title:     string
  amount:    number
  category:  string
  date:      string
  vendor:    string
}

export default function ExpensesPage() {
  const { getToken } = useAuth()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading,  setLoading]  = useState(true)

  const fetchExpenses = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4006/api/books/expenses", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setExpenses(data.data)
    } catch {
      toast.error("Failed to load expenses")
    } finally {
      setLoading(false)
    }
  }

  const deleteExpense = async (id: string) => {
    if (!confirm("Delete this expense?")) return
    try {
      const token = await getToken()
      await fetch(`http://localhost:4006/api/books/expenses/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Expense deleted")
      fetchExpenses()
    } catch {
      toast.error("Failed to delete")
    }
  }

  useEffect(() => { fetchExpenses() }, [])

  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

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
          <h2 className="text-2xl font-bold text-white">Expenses</h2>
          <p className="text-gray-400 mt-1">
            {expenses.length} expenses · Total: ${total.toLocaleString()}
          </p>
        </div>
        <Link
          href="/dashboard/books/expenses/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          Add Expense
        </Link>
      </div>

      {/* Empty */}
      {expenses.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <Receipt size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No expenses yet</p>
          <Link
            href="/dashboard/books/expenses/new"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={14} />
            Add Expense
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Title</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Category</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Vendor</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Date</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Amount</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {expenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-white">{expense.title}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-800 text-gray-400 capitalize">
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-400">{expense.vendor || "—"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-400">{expense.date}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-red-400">${expense.amount.toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => deleteExpense(expense.id)}
                      className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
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