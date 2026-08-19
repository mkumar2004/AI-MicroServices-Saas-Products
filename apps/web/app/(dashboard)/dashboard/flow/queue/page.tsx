"use client"
import { useEffect, useState } from "react"
import { useAuth }             from "@/context/AuthContext"
import {
  Activity, CheckCircle, XCircle,
  Clock, Loader2, RefreshCw, Trash2,
} from "lucide-react"
import toast from "react-hot-toast"

interface QueueStats {
  waiting:   number
  active:    number
  completed: number
  failed:    number
  delayed:   number
}

interface Job {
  id:          string
  workflowId:  string
  status:      string
  error?:      string
  attempts?:   number
  duration?:   number
  progress?:    number | object 
  completedAt?: number
  failedAt?:    number
  startedAt?:   number
}

export default function QueuePage() {
  const { getToken } = useAuth()
  const [stats,    setStats]    = useState<QueueStats | null>(null)
  const [jobs,     setJobs]     = useState<any>(null)
  const [loading,  setLoading]  = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = async () => {
    try {
      const token = await getToken()
      const [statsRes, jobsRes] = await Promise.all([
        fetch("http://localhost:4000/api/flow/queue/stats", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:4000/api/flow/queue/jobs", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      const statsData = await statsRes.json()
      const jobsData  = await jobsRes.json()

      if (statsData.success) setStats(statsData.data)
      if (jobsData.success)  setJobs(jobsData.data)
    } catch {
      toast.error("Failed to load queue data")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const retryJob = async (jobId: string) => {
    try {
      const token = await getToken()
      await fetch(`http://localhost:4000/api/flow/queue/jobs/${jobId}/retry`, {
        method:  "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Job retrying!")
      fetchData()
    } catch {
      toast.error("Failed to retry")
    }
  }

  const deleteJob = async (jobId: string) => {
    try {
      const token = await getToken()
      await fetch(`http://localhost:4000/api/flow/queue/jobs/${jobId}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Job removed")
      fetchData()
    } catch {
      toast.error("Failed to delete")
    }
  }

  useEffect(() => {
    fetchData()
    // Auto refresh every 5 seconds
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [])

  const refresh = () => {
    setRefreshing(true)
    fetchData()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
      </div>
    )
  }

  const statCards = [
    { label: "Waiting",   value: stats?.waiting   || 0, icon: Clock,        color: "text-yellow-400", bg: "bg-yellow-500/10" },
    { label: "Active",    value: stats?.active    || 0, icon: Loader2,      color: "text-blue-400",   bg: "bg-blue-500/10"   },
    { label: "Completed", value: stats?.completed || 0, icon: CheckCircle,  color: "text-green-400",  bg: "bg-green-500/10"  },
    { label: "Failed",    value: stats?.failed    || 0, icon: XCircle,      color: "text-red-400",    bg: "bg-red-500/10"    },
    { label: "Delayed",   value: stats?.delayed   || 0, icon: Activity,     color: "text-purple-400", bg: "bg-purple-500/10" },
  ]

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Job Queue</h2>
          <p className="text-gray-400 mt-1">BullMQ powered workflow execution</p>
        </div>
        <button
          onClick={refresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-sm transition-colors"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
              <div className={`w-8 h-8 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={16} className={stat.color} />
              </div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* Active Jobs */}
      {jobs?.active?.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            Active Jobs ({jobs.active.length})
          </h3>
          <div className="space-y-2">
            {jobs.active.map((job: Job) => (
              <div key={job.id} className="flex items-center justify-between bg-blue-500/5 border border-blue-500/20 rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <Loader2 size={14} className="text-blue-400 animate-spin" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      Job {job.id?.slice(-8)}
                    </p>
                    <p className="text-xs text-gray-500">
                      Workflow: {job.workflowId?.slice(-8)}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-blue-400">
                  {typeof job.progress === "number" ? `${job.progress}%` : "Running"}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Failed Jobs */}
      {jobs?.failed?.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <XCircle size={16} className="text-red-400" />
            Failed Jobs ({jobs.failed.length})
          </h3>
          <div className="space-y-2">
            {jobs.failed.map((job: Job) => (
              <div key={job.id} className="bg-red-500/5 border border-red-500/20 rounded-xl p-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-white">
                    Job {job.id?.slice(-8)}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => retryJob(job.id)}
                      className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 px-2 py-1 bg-blue-500/10 rounded-lg transition-colors"
                    >
                      <RefreshCw size={11} />
                      Retry
                    </button>
                    <button
                      onClick={() => deleteJob(job.id)}
                      className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 px-2 py-1 bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={11} />
                      Delete
                    </button>
                  </div>
                </div>
                <p className="text-xs text-red-400">{job.error}</p>
                <p className="text-xs text-gray-600 mt-1">
                  Attempts: {job.attempts} · Workflow: {job.workflowId?.slice(-8)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Jobs */}
      {jobs?.completed?.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <CheckCircle size={16} className="text-green-400" />
            Recently Completed ({jobs.completed.length})
          </h3>
          <div className="space-y-2">
            {jobs.completed.slice(0, 10).map((job: Job) => (
              <div key={job.id} className="flex items-center justify-between bg-green-500/5 border border-green-500/20 rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <CheckCircle size={14} className="text-green-400" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      Job {job.id?.slice(-8)}
                    </p>
                    <p className="text-xs text-gray-500">
                      Workflow: {job.workflowId?.slice(-8)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-green-400">
                    {job.duration ? `${job.duration}ms` : "Done"}
                  </p>
                  {job.completedAt && (
                    <p className="text-xs text-gray-600">
                      {new Date(job.completedAt).toLocaleTimeString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!jobs?.active?.length && !jobs?.failed?.length && !jobs?.completed?.length && (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <Activity size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No jobs yet</p>
          <p className="text-gray-600 text-sm mt-1">
            Run a workflow to see jobs appear here
          </p>
        </div>
      )}

  {/* Queue Status */}
<div className="rounded-2xl p-4 border bg-green-500/5 border-green-500/20 text-green-400 text-sm flex items-center gap-2">
  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
  ✅ In-memory queue active — no Redis needed. Jobs persist until service restart.
</div>

    </div>
  )
}