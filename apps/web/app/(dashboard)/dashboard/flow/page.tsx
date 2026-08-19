"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import {
  Zap,
  Plus,
  Activity,
  CheckCircle,
  XCircle,
  ArrowRight,
  Settings 
} from "lucide-react"
import toast from "react-hot-toast"

export default function FlowPage() {
  const { getToken } = useAuth()
  const [workflows, setWorkflows] = useState<any[]>([])
  const [logs,      setLogs]      = useState<any[]>([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken()
        const [wRes, lRes] = await Promise.all([
          fetch("http://localhost:4000/api/flow/workflows", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:4000/api/flow/logs", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ])
        const wData = await wRes.json()
        const lData = await lRes.json()
        if (wData.success) setWorkflows(wData.data)
        if (lData.success) setLogs(lData.data)
      } catch {
        toast.error("Failed to load")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const stats = [
    {
      label: "Total Workflows",
      value: workflows.length.toString(),
      icon:  Zap,
      color: "text-blue-400",
      bg:    "bg-blue-500/10",
    },
    {
      label: "Active",
      value: workflows.filter((w) => w.enabled).length.toString(),
      icon:  CheckCircle,
      color: "text-green-400",
      bg:    "bg-green-500/10",
    },
    {
      label: "Total Runs",
      value: workflows.reduce((s, w) => s + (w.runCount || 0), 0).toString(),
      icon:  Activity,
      color: "text-purple-400",
      bg:    "bg-purple-500/10",
    },
    {
      label: "Failed Runs",
      value: logs.filter((l) => l.status === "failed").length.toString(),
      icon:  XCircle,
      color: "text-red-400",
      bg:    "bg-red-500/10",
    },
  ]

  const quickLinks = [
    {
      label: "Workflows",
      desc:  "Create and manage automations",
      href:  "/dashboard/flow/workflows",
      icon:  Zap,
      color: "text-blue-400",
      bg:    "bg-blue-500/10",
    },
    {
      label: "Execution Logs",
      desc:  "View workflow run history",
      href:  "/dashboard/flow/logs",
      icon:  Activity,
      color: "text-purple-400",
      bg:    "bg-purple-500/10",
    },
  ]

  return (
    <div className="space-y-8">

      {/* Header */}
      {/* <Link
  href="/dashboard/flow/settings"
  className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-colors"
>
  <Settings size={16} />
  Settings
</Link> */}

        {/* <Link
  href="/dashboard/flow/editor"
  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
>
  <Plus size={16} />
  Open Editor
</Link> */}
<Link
  href="/dashboard/flow/queue"
  className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-colors"
>
  <Activity size={16} />
  Queue
</Link>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">NexaFlow</h2>
          <p className="text-gray-400 mt-1">Workflow automation engine</p>
        </div>
        <Link
          href="/dashboard/flow/editor"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          New Workflow
        </Link>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
              >
                <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}>
                  <Icon size={18} className={stat.color} />
                </div>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
              </div>
            )
          })}
        </div>
      )}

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

      {/* Recent Logs */}
      {logs.length > 0 && (
        <div>
          <h3 className="font-semibold text-white mb-4">Recent Executions</h3>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Workflow</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Status</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Ran At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {logs.slice(0, 5).map((log) => (
                  <tr key={log.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-3">
                      <p className="text-sm font-medium text-white">{log.workflowName}</p>
                    </td>
                    <td className="px-6 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        log.status === "success"
                          ? "bg-green-500/10 text-green-400"
                          : log.status === "running"
                          ? "bg-blue-500/10 text-blue-400"
                          : "bg-red-500/10 text-red-400"
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <p className="text-sm text-gray-400">
                        {new Date(log.startedAt).toLocaleString()}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  )
}