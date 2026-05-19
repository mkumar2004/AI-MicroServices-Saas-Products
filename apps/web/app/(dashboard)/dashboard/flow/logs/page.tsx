"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { Activity } from "lucide-react"
import toast from "react-hot-toast"

interface Log {
  id:           string
  workflowName: string
  status:       string
  steps:        any[]
  startedAt:    string
  completedAt:  string
  error:        string
}

export default function LogsPage() {
  const { getToken } = useAuth()
  const [logs,     setLogs]     = useState<Log[]>([])
  const [loading,  setLoading]  = useState(true)
  const [selected, setSelected] = useState<Log | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken()
        const res   = await fetch("http://localhost:4009/api/flow/logs", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data.success) setLogs(data.data)
      } catch {
        toast.error("Failed to load logs")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Execution Logs</h2>
        <p className="text-gray-400 mt-1">{logs.length} total executions</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <Activity size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No executions yet</p>
          <p className="text-gray-600 text-sm mt-1">
            Run a workflow to see execution logs
          </p>
        </div>
      ) : (
        <div className="flex gap-6">

          {/* Log List */}
          <div className="w-96 shrink-0 space-y-2">
            {logs.map((log) => (
              <button
                key={log.id}
                onClick={() => setSelected(log)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  selected?.id === log.id
                    ? "bg-gray-800 border-gray-600"
                    : "bg-gray-900 border-gray-800 hover:border-gray-700"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-white text-sm">
                    {log.workflowName}
                  </p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    log.status === "success"
                      ? "bg-green-500/10 text-green-400"
                      : log.status === "running"
                      ? "bg-blue-500/10 text-blue-400"
                      : "bg-red-500/10 text-red-400"
                  }`}>
                    {log.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {new Date(log.startedAt).toLocaleString()}
                </p>
              </button>
            ))}
          </div>

          {/* Log Detail */}
          <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl p-6">
            {selected ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-white text-lg">
                    {selected.workflowName}
                  </h3>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span>Started: {new Date(selected.startedAt).toLocaleString()}</span>
                    {selected.completedAt && (
                      <span>Ended: {new Date(selected.completedAt).toLocaleString()}</span>
                    )}
                  </div>
                </div>

                {selected.error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                    <p className="text-sm text-red-400">{selected.error}</p>
                  </div>
                )}

                <div>
                  <p className="text-sm font-semibold text-gray-400 mb-3">
                    Steps ({selected.steps?.length || 0})
                  </p>
                  <div className="space-y-2">
                    {selected.steps?.map((step, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl border text-sm ${
                          step.status === "success"
                            ? "bg-green-500/5 border-green-500/20"
                            : "bg-red-500/5 border-red-500/20"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-white capitalize">
                            {step.action}
                          </p>
                          <span className={`text-xs ${
                            step.status === "success"
                              ? "text-green-400"
                              : "text-red-400"
                          }`}>
                            {step.status}
                          </span>
                        </div>
                        {step.error && (
                          <p className="text-xs text-red-400 mt-1">{step.error}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-600">
                <div className="text-center">
                  <Activity size={40} className="mx-auto mb-3" />
                  <p className="font-medium">Select a log to view details</p>
                </div>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  )
}