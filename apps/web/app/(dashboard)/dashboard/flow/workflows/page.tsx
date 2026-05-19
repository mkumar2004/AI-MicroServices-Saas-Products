"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { Plus, Zap, Play, Trash2, ToggleLeft, ToggleRight } from "lucide-react"
import toast from "react-hot-toast"

interface Workflow {
  id:          string
  name:        string
  description: string
  trigger:     { type: string; cron?: string }
  enabled:     boolean
  runCount:    number
  lastRunAt:   string
  createdAt:   string
}

export default function WorkflowsPage() {
  const { getToken } = useAuth()
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [loading,   setLoading]   = useState(true)

  const fetchWorkflows = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4009/api/flow/workflows", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setWorkflows(data.data)
    } catch {
      toast.error("Failed to load workflows")
    } finally {
      setLoading(false)
    }
  }

  const toggleWorkflow = async (id: string) => {
    try {
      const token = await getToken()
      const res   = await fetch(
        `http://localhost:4009/api/flow/workflows/${id}/toggle`,
        {
          method:  "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      const data = await res.json()
      if (data.success) {
        toast.success(data.message)
        fetchWorkflows()
      }
    } catch {
      toast.error("Failed to toggle")
    }
  }

  const runWorkflow = async (id: string) => {
    try {
      const token = await getToken()
      await fetch(`http://localhost:4009/api/flow/workflows/${id}/run`, {
        method:  "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Workflow running!")
      setTimeout(fetchWorkflows, 2000)
    } catch {
      toast.error("Failed to run workflow")
    }
  }

  const deleteWorkflow = async (id: string) => {
    if (!confirm("Delete this workflow?")) return
    try {
      const token = await getToken()
      await fetch(`http://localhost:4009/api/flow/workflows/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Workflow deleted")
      fetchWorkflows()
    } catch {
      toast.error("Failed to delete")
    }
  }

  useEffect(() => { fetchWorkflows() }, [])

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
          <h2 className="text-2xl font-bold text-white">Workflows</h2>
          <p className="text-gray-400 mt-1">{workflows.length} workflows</p>
        </div>
        <Link
          href="/dashboard/flow/workflows/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          New Workflow
        </Link>
      </div>

      {/* Empty */}
      {workflows.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <Zap size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No workflows yet</p>
          <p className="text-gray-600 text-sm mt-1">
            Create your first automation workflow
          </p>
          <Link
            href="/dashboard/flow/workflows/new"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={14} />
            New Workflow
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {workflows.map((workflow) => (
            <div
              key={workflow.id}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  workflow.enabled ? "bg-blue-500/10" : "bg-gray-800"
                }`}>
                  <Zap size={18} className={workflow.enabled ? "text-blue-400" : "text-gray-600"} />
                </div>
                <div>
                  <p className="font-semibold text-white">{workflow.name}</p>
                  <p className="text-sm text-gray-500">{workflow.description}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-600 capitalize">
                      Trigger: {workflow.trigger?.type}
                    </span>
                    <span className="text-xs text-gray-600">
                      Runs: {workflow.runCount || 0}
                    </span>
                    {workflow.lastRunAt && (
                      <span className="text-xs text-gray-600">
                        Last: {new Date(workflow.lastRunAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Toggle */}
                <button
                  onClick={() => toggleWorkflow(workflow.id)}
                  className={`p-2 rounded-xl transition-colors ${
                    workflow.enabled
                      ? "text-green-400 hover:bg-green-500/10"
                      : "text-gray-600 hover:bg-gray-800"
                  }`}
                >
                  {workflow.enabled
                    ? <ToggleRight size={20} />
                    : <ToggleLeft size={20} />
                  }
                </button>

                {/* Run */}
                <button
                  onClick={() => runWorkflow(workflow.id)}
                  className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl transition-colors"
                >
                  <Play size={16} />
                </button>

                {/* Delete */}
                <button
                  onClick={() => deleteWorkflow(workflow.id)}
                  className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}