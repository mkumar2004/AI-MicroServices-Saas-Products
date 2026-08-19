"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import toast from "react-hot-toast"

interface Action {
  type:       string
  url?:       string
  collection?: string
  data?:      string
  message?:   string
  seconds?:   number
}

export default function NewWorkflowPage() {
  const router       = useRouter()
  const { getToken } = useAuth()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name:        "",
    description: "",
    stopOnError: false,
  })
  const [trigger, setTrigger] = useState({
    type: "manual",
    cron: "",
  })
  const [actions, setActions] = useState<Action[]>([
    { type: "notification", message: "Workflow executed!" },
  ])

  const addAction = () => {
    setActions([...actions, { type: "notification", message: "" }])
  }

  const removeAction = (index: number) => {
    setActions(actions.filter((_, i) => i !== index))
  }

  const updateAction = (index: number, field: string, value: any) => {
    const updated = [...actions]
    updated[index] = { ...updated[index], [field]: value }
    setActions(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4000/api/flow/workflows", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({ ...form, trigger, actions }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      toast.success("Workflow created!")
      router.push("/dashboard/flow/workflows")
    } catch (error: any) {
      toast.error(error.message || "Failed to create workflow")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/flow/workflows"
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-white">New Workflow</h2>
          <p className="text-gray-400 mt-1">Create an automation workflow</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Basic Info */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-white">Basic Info</h3>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Workflow Name *
            </label>
            <input
              required
              placeholder="Send welcome email"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Description
            </label>
            <input
              placeholder="What does this workflow do?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="stopOnError"
              checked={form.stopOnError}
              onChange={(e) => setForm({ ...form, stopOnError: e.target.checked })}
              className="w-4 h-4 rounded border-gray-600"
            />
            <label htmlFor="stopOnError" className="text-sm text-gray-300">
              Stop on error
            </label>
          </div>
        </div>

        {/* Trigger */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-white">Trigger</h3>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Trigger Type
            </label>
            <select
              value={trigger.type}
              onChange={(e) => setTrigger({ ...trigger, type: e.target.value })}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
            >
              <option value="manual">Manual — Run by button click</option>
              <option value="webhook">Webhook — External HTTP call</option>
              <option value="schedule">Schedule — Cron expression</option>
            </select>
          </div>

          {trigger.type === "schedule" && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Cron Expression
              </label>
              <input
                placeholder="0 9 * * * (every day at 9am)"
                value={trigger.cron}
                onChange={(e) => setTrigger({ ...trigger, cron: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors font-mono text-sm"
              />
              <p className="text-xs text-gray-600 mt-1">
                Examples: `* * * * *` every minute · `0 9 * * *` daily 9am · `0 0 * * 1` every Monday
              </p>
            </div>
          )}

          {trigger.type === "webhook" && (
            <div className="bg-gray-800 rounded-xl p-3">
              <p className="text-xs text-gray-400">
                Your webhook URL will be generated after saving:
              </p>
              <p className="text-xs text-blue-400 font-mono mt-1">
                POST http://localhost:4000/api/flow/webhook/YOUR_ORG_ID/WORKFLOW_ID
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Actions</h3>
            <button
              type="button"
              onClick={addAction}
              className="flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              <Plus size={14} />
              Add Action
            </button>
          </div>

          {actions.map((action, index) => (
            <div
              key={index}
              className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white">
                  Action {index + 1}
                </p>
                {actions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAction(index)}
                    className="p-1 text-gray-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <select
                value={action.type}
                onChange={(e) => updateAction(index, "type", e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
              >
                <option value="notification">Notification — Log a message</option>
                <option value="webhook">Webhook — Call external URL</option>
                <option value="create_document">Create Document — Add to Firestore</option>
                <option value="delay">Delay — Wait N seconds</option>
              </select>

              {action.type === "notification" && (
                <input
                  placeholder="Notification message"
                  value={action.message || ""}
                  onChange={(e) => updateAction(index, "message", e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              )}

              {action.type === "webhook" && (
                <input
                  placeholder="https://your-api.com/endpoint"
                  value={action.url || ""}
                  onChange={(e) => updateAction(index, "url", e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              )}

              {action.type === "create_document" && (
                <div className="space-y-2">
                  <input
                    placeholder="Collection name (e.g. notifications)"
                    value={action.collection || ""}
                    onChange={(e) => updateAction(index, "collection", e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {action.type === "delay" && (
                <input
                  type="number"
                  min="1"
                  placeholder="Seconds to wait"
                  value={action.seconds || ""}
                  onChange={(e) => updateAction(index, "seconds", Number(e.target.value))}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              )}
            </div>
          ))}
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
          >
            {loading ? "Creating..." : "Create Workflow"}
          </button>
          <Link
            href="/dashboard/flow/workflows"
            className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold rounded-xl transition-colors"
          >
            Cancel
          </Link>
        </div>

      </form>
    </div>
  )
}