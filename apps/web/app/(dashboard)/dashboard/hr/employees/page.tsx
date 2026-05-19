"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { Plus, Users, Trash2, Pencil } from "lucide-react"
import toast from "react-hot-toast"

interface Employee {
  id:         string
  employeeId: string
  firstName:  string
  lastName:   string
  email:      string
  department: string
  position:   string
  salary:     number
  joinDate:   string
  status:     string
}

export default function EmployeesPage() {
  const { getToken } = useAuth()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading,   setLoading]   = useState(true)

  const fetchEmployees = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4007/api/hr/employees", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setEmployees(data.data)
    } catch {
      toast.error("Failed to load employees")
    } finally {
      setLoading(false)
    }
  }

  const deleteEmployee = async (id: string) => {
    if (!confirm("Delete this employee?")) return
    try {
      const token = await getToken()
      await fetch(`http://localhost:4007/api/hr/employees/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Employee deleted")
      fetchEmployees()
    } catch {
      toast.error("Failed to delete")
    }
  }

  useEffect(() => { fetchEmployees() }, [])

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
          <h2 className="text-2xl font-bold text-white">Employees</h2>
          <p className="text-gray-400 mt-1">{employees.length} employees</p>
        </div>
        <Link
          href="/dashboard/hr/employees/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          Add Employee
        </Link>
      </div>

      {/* Empty */}
      {employees.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <Users size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No employees yet</p>
          <Link
            href="/dashboard/hr/employees/new"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={14} />
            Add Employee
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Employee</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Department</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Position</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Salary</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Join Date</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-semibold">
                          {emp.firstName[0]}{emp.lastName?.[0]}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-white">
                          {emp.firstName} {emp.lastName}
                        </p>
                        <p className="text-xs text-gray-500">{emp.employeeId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-400 capitalize">{emp.department}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-300">{emp.position}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-white">${emp.salary.toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-400">{emp.joinDate}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      emp.status === "active"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-gray-700 text-gray-400"
                    }`}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => deleteEmployee(emp.id)}
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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