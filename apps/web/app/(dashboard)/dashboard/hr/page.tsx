"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import {
  Users,
  UserPlus,
  Calendar,
  Clock,
  DollarSign,
  ArrowRight,
} from "lucide-react"
import toast from "react-hot-toast"

export default function HRPage() {
  const { getToken } = useAuth()
  const [empCount, setEmpCount] = useState(0)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken()
        const res   = await fetch("http://localhost:4007/api/hr/employees", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data.success) setEmpCount(data.data.length)
      } catch {
        toast.error("Failed to load HR data")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const stats = [
    { label: "Total Employees", value: empCount.toString(), icon: Users,    color: "text-blue-400",   bg: "bg-blue-500/10"   },
    { label: "On Leave Today",  value: "0",                 icon: Calendar, color: "text-yellow-400", bg: "bg-yellow-500/10" },
    { label: "Present Today",   value: "0",                 icon: Clock,    color: "text-green-400",  bg: "bg-green-500/10"  },
    { label: "Payroll Due",     value: "$0",                icon: DollarSign,color:"text-purple-400", bg: "bg-purple-500/10" },
  ]

  const quickLinks = [
    { label: "Employees",  desc: "Manage your team",         href: "/dashboard/hr/employees",  icon: Users,     color: "text-blue-400",   bg: "bg-blue-500/10"   },
    { label: "Leaves",     desc: "Track leave requests",     href: "/dashboard/hr/leaves",     icon: Calendar,  color: "text-yellow-400", bg: "bg-yellow-500/10" },
    { label: "Attendance", desc: "Daily attendance tracker", href: "/dashboard/hr/attendance", icon: Clock,     color: "text-green-400",  bg: "bg-green-500/10"  },
    { label: "Payroll",    desc: "Generate payslips",        href: "/dashboard/hr/payroll",    icon: DollarSign,color: "text-purple-400", bg: "bg-purple-500/10" },
  ]

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">NexaHR</h2>
          <p className="text-gray-400 mt-1">Human resources and payroll</p>
        </div>
        <Link
          href="/dashboard/hr/employees/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <UserPlus size={16} />
          Add Employee
        </Link>
      </div>

      {/* Stats */}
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