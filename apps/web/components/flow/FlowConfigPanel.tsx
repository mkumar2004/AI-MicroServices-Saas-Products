// "use client"
// import { useEffect, useState } from "react"
// import { useFlowStore }        from "./store/flowStore"
// import { X, Trash2 }           from "lucide-react"
// import { useAuth } from "@/context/AuthContext"
// const stop = (e: any) => e.stopPropagation()

// const Input = ({ value, onChange, placeholder, type = "text", className = "" }: {
//   value: string | number
//   onChange: (v: string) => void
//   placeholder?: string
//   type?: string
//   className?: string
// }) => (
//   <input
//     type={type}
//     value={value}
//     onChange={(e) => onChange(e.target.value)}
//     placeholder={placeholder}
//     onKeyDown={stop}
//     onKeyUp={stop}
//     onKeyPress={stop}
//     onMouseDown={stop}
//     onClick={stop}
//     className={`w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
//       text-white text-sm placeholder-gray-600
//       focus:outline-none focus:border-blue-500 transition-colors ${className}`}
//   />
// )

// const Textarea = ({ value, onChange, placeholder, rows = 3 }: {
//   value: string
//   onChange: (v: string) => void
//   placeholder?: string
//   rows?: number
// }) => (
//   <textarea
//     rows={rows}
//     value={value}
//     onChange={(e) => onChange(e.target.value)}
//     placeholder={placeholder}
//     onKeyDown={stop}
//     onKeyUp={stop}
//     onKeyPress={stop}
//     onMouseDown={stop}
//     onClick={stop}
//     className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
//       text-white text-sm placeholder-gray-600
//       focus:outline-none focus:border-blue-500
//       transition-colors resize-none"
//   />
// )

// const Select = ({ value, onChange, children }: {
//   value: string
//   onChange: (v: string) => void
//   children: React.ReactNode
// }) => (
//   <select
//     value={value}
//     onChange={(e) => onChange(e.target.value)}
//     onKeyDown={stop}
//     onMouseDown={stop}
//     onClick={stop}
//     className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
//       text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
//   >
//     {children}
//   </select>
// )

// const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
//   <div>
//     <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
//     {children}
//   </div>
// )

// export default function FlowConfigPanel() {
//   const { selectedNode, updateNodeData, deleteNode, setSelectedNode } = useFlowStore()

//   // ─── LOCAL STATE ───────────────────────────
//   // This is the key fix — inputs use local state
//   // so typing is smooth, then we sync to store
//   const [localData, setLocalData] = useState<Record<string, any>>({})

//   // Sync from store when node changes
//   useEffect(() => {
//     if (selectedNode) {
//       setLocalData({ ...(selectedNode.data as any) })
//     }
//   }, [selectedNode?.id]) // Only reset when node ID changes, not data

//   if (!selectedNode) return null

//   // Update local state immediately (smooth typing)
//   // and sync to store at the same time
//   const update = (field: string, value: any) => {
//     setLocalData((prev) => ({ ...prev, [field]: value }))
//     updateNodeData(selectedNode.id, { [field]: value })
//   }

//   const d = localData

//   return (
//     <div
//       className="w-72 bg-gray-900 border-l border-gray-800 flex flex-col h-full overflow-hidden shrink-0"
//       onMouseDown={stop}
//       onClick={stop}
//       onKeyDown={stop}
//       onKeyUp={stop}
//     >
//       {/* Header */}
//       <div className="flex items-center justify-between p-4 border-b border-gray-800">
//         <div>
//           <p className="text-sm font-bold text-white">{d.label || "Node"}</p>
//           <p className="text-xs text-gray-500 capitalize mt-0.5">
//             {selectedNode.type} node
//           </p>
//         </div>
//         <div className="flex items-center gap-1">
//           <button
//             onMouseDown={stop}
//             onClick={(e) => { stop(e); deleteNode(selectedNode.id); setSelectedNode(null) }}
//             className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
//           >
//             <Trash2 size={14} />
//           </button>
//           <button
//             onMouseDown={stop}
//             onClick={(e) => { stop(e); setSelectedNode(null) }}
//             className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
//           >
//             <X size={14} />
//           </button>
//         </div>
//       </div>

//       {/* Config Fields */}
//       <div className="flex-1 overflow-y-auto p-4 space-y-4">

//         {/* ── TRIGGER ──────────────────────── */}
//         {selectedNode.type === "trigger" && (
//           <>
//             {d.nodeType === "schedule" && (
//               <Field label="Cron Expression">
//                 <Input
//                   value={d.cron || ""}
//                   onChange={(v) => update("cron", v)}
//                   placeholder="0 9 * * *"
//                   className="font-mono"
//                 />
//                 <div className="mt-2 space-y-1 text-xs text-gray-600">
//                   <p>Every minute: <span className="text-gray-400 font-mono">* * * * *</span></p>
//                   <p>Daily 9am: <span className="text-gray-400 font-mono">0 9 * * *</span></p>
//                   <p>Weekly Mon: <span className="text-gray-400 font-mono">0 0 * * 1</span></p>
//                 </div>
//               </Field>
//             )}
//             {d.nodeType === "webhook" && (
//               <Field label="Webhook URL">
//                 <div className="bg-gray-800 rounded-xl p-3 text-xs text-blue-400 font-mono break-all">
//                   POST /api/flow/webhook/:orgId/:workflowId
//                 </div>
//               </Field>
//             )}
//             {d.nodeType === "email" && (
//               <Field label="Filter (from email)">
//                 <Input
//                   value={d.filter || ""}
//                   onChange={(v) => update("filter", v)}
//                   placeholder="sender@example.com"
//                 />
//               </Field>
//             )}
//           </>
//         )}

//         {/* ── AI NODES ─────────────────────── */}
//         {selectedNode.type === "ai" && (
//           <>
//             <Field label="AI Model">
//               <Select
//                 value={d.model || "llama-3.3-70b-versatile"}
//                 onChange={(v) => update("model", v)}
//               >
//                 <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Groq)</option>
//                 <option value="mixtral-8x7b-32768">Mixtral 8x7B (Groq)</option>
//                 <option value="llama-3.1-8b-instant">Llama 3.1 8B (Fast)</option>
//                 <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
//                 <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
//               </Select>
//             </Field>
//             <Field label="Prompt">
//               <Textarea
//                 rows={5}
//                 value={d.prompt || ""}
//                 onChange={(v) => update("prompt", v)}
//                 placeholder="Write your prompt here... Use {{variable}} for dynamic values"
//               />
//             </Field>
//             <Field label="Output Variable Name">
//               <Input
//                 value={d.outputVar || "ai_result"}
//                 onChange={(v) => update("outputVar", v)}
//                 placeholder="ai_result"
//                 className="font-mono"
//               />
//             </Field>
//             {d.nodeType === "ai_classify" && (
//               <Field label="Categories (comma separated)">
//                 <Input
//                   value={d.categories || ""}
//                   onChange={(v) => update("categories", v)}
//                   placeholder="positive, negative, neutral"
//                 />
//               </Field>
//             )}
//             {d.nodeType === "ai_extract" && (
//               <Field label="Fields to Extract">
//                 <Input
//                   value={d.fields || ""}
//                   onChange={(v) => update("fields", v)}
//                   placeholder="name, email, phone"
//                 />
//               </Field>
//             )}
//             {d.nodeType === "ai_translate" && (
//               <Field label="Target Language">
//                 <Input
//                   value={d.targetLanguage || ""}
//                   onChange={(v) => update("targetLanguage", v)}
//                   placeholder="Spanish"
//                 />
//               </Field>
//             )}
//           </>
//         )}

//         {/* ── GMAIL ────────────────────────── */}
//         {selectedNode.type === "action" && d.nodeType === "gmail_send" && (
//           <>
//             <Field label="To">
//               <Input value={d.to || ""} onChange={(v) => update("to", v)} placeholder="{{contact.email}}" />
//             </Field>
//             <Field label="Subject">
//               <Input value={d.subject || ""} onChange={(v) => update("subject", v)} placeholder="Email subject..." />
//             </Field>
//             <Field label="Body">
//               <Textarea rows={4} value={d.body || ""} onChange={(v) => update("body", v)} placeholder="Email body... Use {{variable}}" />
//             </Field>
//             <Field label="CC (optional)">
//               <Input value={d.cc || ""} onChange={(v) => update("cc", v)} placeholder="cc@example.com" />
//             </Field>
//           </>
//         )}

//         {/* ── GOOGLE SHEETS ────────────────── */}
//         {selectedNode.type === "action" && d.nodeType === "google_sheets" && (
//           <>
//             <Field label="Spreadsheet ID">
//               <Input value={d.spreadsheetId || ""} onChange={(v) => update("spreadsheetId", v)} placeholder="From the Google Sheets URL" />
//             </Field>
//             <Field label="Range">
//               <Input value={d.range || "Sheet1!A:Z"} onChange={(v) => update("range", v)} placeholder="Sheet1!A:Z" className="font-mono" />
//             </Field>
//             <Field label="Operation">
//               <Select value={d.operation || "append"} onChange={(v) => update("operation", v)}>
//                 <option value="append">Append Row</option>
//                 <option value="read">Read Rows</option>
//                 <option value="update">Update Row</option>
//               </Select>
//             </Field>
//           </>
//         )}

//         {/* ── GOOGLE CALENDAR ──────────────── */}
//         {selectedNode.type === "action" && d.nodeType === "google_calendar" && (
//           <>
//             <Field label="Event Title">
//               <Input value={d.title || ""} onChange={(v) => update("title", v)} placeholder="Meeting with {{contact.name}}" />
//             </Field>
//             <Field label="Start Time">
//               <Input value={d.startTime || ""} onChange={(v) => update("startTime", v)} placeholder="2026-03-20T09:00:00" />
//             </Field>
//             <Field label="Duration (minutes)">
//               <Input type="number" value={d.duration || 60} onChange={(v) => update("duration", Number(v))} placeholder="60" />
//             </Field>
//             <Field label="Attendees (comma separated)">
//               <Input value={d.attendees || ""} onChange={(v) => update("attendees", v)} placeholder="email1@example.com" />
//             </Field>
//           </>
//         )}

//         {/* ── YOUTUBE ──────────────────────── */}
//         {selectedNode.type === "action" && d.nodeType === "youtube_upload" && (
//           <>
//             <Field label="Video Title">
//               <Input value={d.title || ""} onChange={(v) => update("title", v)} placeholder="{{ai_result}}" />
//             </Field>
//             <Field label="Description">
//               <Textarea rows={3} value={d.description || ""} onChange={(v) => update("description", v)} placeholder="Video description..." />
//             </Field>
//             <Field label="Tags (comma separated)">
//               <Input value={d.tags || ""} onChange={(v) => update("tags", v)} placeholder="tech, tutorial, ai" />
//             </Field>
//             <Field label="Schedule Publish">
//               <Input type="datetime-local" value={d.publishAt || ""} onChange={(v) => update("publishAt", v)} />
//             </Field>
//           </>
//         )}

//         {/* ── SLACK ────────────────────────── */}
//         {selectedNode.type === "action" && d.nodeType === "slack_post" && (
//           <>
//             <Field label="Webhook URL">
//               <Input value={d.webhookUrl || ""} onChange={(v) => update("webhookUrl", v)} placeholder="https://hooks.slack.com/services/..." />
//             </Field>
//             <Field label="Channel">
//               <Input value={d.channel || "#general"} onChange={(v) => update("channel", v)} placeholder="#general" />
//             </Field>
//             <Field label="Message">
//               <Textarea rows={3} value={d.message || ""} onChange={(v) => update("message", v)} placeholder="New order: {{order.id}}" />
//             </Field>
//           </>
//         )}

//         {/* ── TEAMS ────────────────────────── */}
//         {selectedNode.type === "action" && d.nodeType === "teams_message" && (
//           <>
//             <Field label="Teams Webhook URL">
//               <Input value={d.webhookUrl || ""} onChange={(v) => update("webhookUrl", v)} placeholder="https://outlook.office.com/webhook/..." />
//             </Field>
//             <Field label="Title">
//               <Input value={d.title || ""} onChange={(v) => update("title", v)} placeholder="NexaFlow Alert" />
//             </Field>
//             <Field label="Message">
//               <Textarea rows={3} value={d.message || ""} onChange={(v) => update("message", v)} placeholder="Message to post in Teams..." />
//             </Field>
//           </>
//         )}

//         {/* ── HTTP REQUEST ─────────────────── */}
//         {selectedNode.type === "action" && d.nodeType === "http_request" && (
//           <>
//             <Field label="URL">
//               <Input value={d.url || ""} onChange={(v) => update("url", v)} placeholder="https://api.example.com/endpoint" />
//             </Field>
//             <Field label="Method">
//               <Select value={d.method || "POST"} onChange={(v) => update("method", v)}>
//                 <option>GET</option>
//                 <option>POST</option>
//                 <option>PUT</option>
//                 <option>DELETE</option>
//                 <option>PATCH</option>
//               </Select>
//             </Field>
//             <Field label="Body (JSON)">
//               <Textarea rows={4} value={d.body || ""} onChange={(v) => update("body", v)} placeholder='{"key": "{{variable}}"}' />
//             </Field>
//           </>
//         )}

//         {/* ── IF CONDITION ─────────────────── */}
//         {selectedNode.type === "logic" && d.nodeType === "if_condition" && (
//           <>
//             <Field label="Left Value">
//               <Input value={d.leftValue || ""} onChange={(v) => update("leftValue", v)} placeholder="{{variable}}" />
//             </Field>
//             <Field label="Operator">
//               <Select value={d.operator || "equals"} onChange={(v) => update("operator", v)}>
//                 <option value="equals">Equals</option>
//                 <option value="not_equals">Not Equals</option>
//                 <option value="contains">Contains</option>
//                 <option value="greater_than">Greater Than</option>
//                 <option value="less_than">Less Than</option>
//                 <option value="exists">Exists</option>
//               </Select>
//             </Field>
//             <Field label="Right Value">
//               <Input value={d.rightValue || ""} onChange={(v) => update("rightValue", v)} placeholder="Compare value" />
//             </Field>
//           </>
//         )}

//         {/* ── WAIT ─────────────────────────── */}
//         {selectedNode.type === "logic" && d.nodeType === "wait" && (
//           <Field label="Wait Duration">
//             <div className="flex gap-2">
//               <Input
//                 type="number"
//                 value={d.duration || 5}
//                 onChange={(v) => update("duration", Number(v))}
//                 placeholder="5"
//                 className="flex-1"
//               />
//               <Select value={d.unit || "seconds"} onChange={(v) => update("unit", v)}>
//                 <option value="seconds">Seconds</option>
//                 <option value="minutes">Minutes</option>
//                 <option value="hours">Hours</option>
//               </Select>
//             </div>
//           </Field>
//         )}

//         {/* ── CREATE CONTACT ───────────────── */}
//         {selectedNode.type === "action" && d.nodeType === "create_contact" && (
//           <>
//             <Field label="First Name">
//               <Input value={d.firstName || ""} onChange={(v) => update("firstName", v)} placeholder="{{trigger.firstName}}" />
//             </Field>
//             <Field label="Last Name">
//               <Input value={d.lastName || ""} onChange={(v) => update("lastName", v)} placeholder="{{trigger.lastName}}" />
//             </Field>
//             <Field label="Email">
//               <Input value={d.email || ""} onChange={(v) => update("email", v)} placeholder="{{trigger.email}}" />
//             </Field>
//             <Field label="Status">
//               <Select value={d.status || "lead"} onChange={(v) => update("status", v)}>
//                 <option value="lead">Lead</option>
//                 <option value="prospect">Prospect</option>
//                 <option value="customer">Customer</option>
//               </Select>
//             </Field>
//           </>
//         )}

//         {/* ── NOTIFICATION ─────────────────── */}
//         {d.nodeType === "notification" && (
//           <Field label="Message">
//             <Textarea
//               rows={3}
//               value={d.message || ""}
//               onChange={(v) => update("message", v)}
//               placeholder="Workflow step completed!"
//             />
//           </Field>
//         )}

//       </div>
//     </div>
//   )
// }
"use client"
import { useEffect, useState } from "react"
import { useFlowStore }        from "./store/flowStore"
import { useAuth }             from "@/context/AuthContext"
import { X, Trash2, ExternalLink, Plus, Loader2 } from "lucide-react"

const stop = (e: any) => e.stopPropagation()

// ─── REUSABLE COMPONENTS ───────────────────
const Input = ({ value, onChange, placeholder, type = "text", className = "" }: {
  value:        string | number
  onChange:     (v: string) => void
  placeholder?: string
  type?:        string
  className?:   string
}) => (
  <input
    type={type}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    onKeyDown={stop} onKeyUp={stop} onKeyPress={stop}
    onMouseDown={stop} onClick={stop}
    className={`w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
      text-white text-sm placeholder-gray-600
      focus:outline-none focus:border-blue-500 transition-colors ${className}`}
  />
)

const Textarea = ({ value, onChange, placeholder, rows = 3 }: {
  value:        string
  onChange:     (v: string) => void
  placeholder?: string
  rows?:        number
}) => (
  <textarea
    rows={rows}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    onKeyDown={stop} onKeyUp={stop} onKeyPress={stop}
    onMouseDown={stop} onClick={stop}
    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
      text-white text-sm placeholder-gray-600
      focus:outline-none focus:border-blue-500 transition-colors resize-none"
  />
)

const Select = ({ value, onChange, children }: {
  value:    string
  onChange: (v: string) => void
  children: React.ReactNode
}) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    onKeyDown={stop} onMouseDown={stop} onClick={stop}
    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
      text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
  >
    {children}
  </select>
)

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
    {children}
  </div>
)

const Hint = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs text-gray-600 mt-1">{children}</p>
)

const VarHint = ({ vars }: { vars: string[] }) => (
  <div className="mt-1.5 bg-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-500">
    Available: {vars.map((v) => (
      <span key={v} className="font-mono text-blue-400 mr-1">{`{{${v}}}`}</span>
    ))}
  </div>
)

// ─── SMART SHEET PICKER ────────────────────
function SheetPicker({ value, onChange, token }: {
  value:    string
  onChange: (id: string, name: string) => void
  token:    string | null
}) {
  const [sheets,   setSheets]   = useState<any[]>([])
  const [loading,  setLoading]  = useState(false)
  const [creating, setCreating] = useState(false)
  const [error,    setError]    = useState("")

  useEffect(() => {
    if (!token) return
    setLoading(true)
    setError("")
    fetch("http://localhost:4009/api/flow/google/sheets", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setSheets(d.data || [])
        else setError("Connect Google first in Settings")
      })
      .catch(() => setError("Connect Google first in Settings"))
      .finally(() => setLoading(false))
  }, [token])

  const createNew = async () => {
    if (!token) return
    setCreating(true)
    try {
      const res  = await fetch(
        "http://localhost:4009/api/flow/google/sheets/create",
        {
          method:  "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify({ title: "NexaFlow Logs" }),
        }
      )
      const data = await res.json()
      if (data.success) {
        setSheets((prev) => [data.data, ...prev])
        onChange(data.data.id, data.data.name)
      }
    } catch {}
    setCreating(false)
  }

  if (loading) return (
    <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 rounded-xl text-xs text-gray-500">
      <Loader2 size={12} className="animate-spin" />
      Loading your sheets...
    </div>
  )

  if (error) return (
    <div className="space-y-2">
      <div className="px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
        {error}
      </div>
      <a
        href="/dashboard/flow/settings"
        target="_blank"
        className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
      >
        <ExternalLink size={11} />
        Connect Google in Settings
      </a>
    </div>
  )

  return (
    <div className="space-y-2">
      <select
        value={value}
        onChange={(e) => {
          const sheet = sheets.find((s: any) => s.id === e.target.value)
          onChange(e.target.value, sheet?.name || "")
        }}
        onKeyDown={stop} onMouseDown={stop} onClick={stop}
        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
          text-white text-sm focus:outline-none focus:border-green-500 transition-colors"
      >
        <option value="">— Select a sheet —</option>
        {sheets.map((s: any) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={createNew}
          disabled={creating}
          onMouseDown={stop}
          className="flex items-center gap-1 text-xs text-green-400 hover:text-green-300 transition-colors disabled:opacity-50"
        >
          {creating
            ? <><Loader2 size={11} className="animate-spin" /> Creating...</>
            : <><Plus size={11} /> Create new sheet</>
          }
        </button>

        {value && (
          <a
            href={`https://docs.google.com/spreadsheets/d/${value}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
          >
            <ExternalLink size={11} />
            Open
          </a>
        )}
      </div>
    </div>
  )
}

// ─── MAIN PANEL ────────────────────────────
export default function FlowConfigPanel() {
  const {
    selectedNode,
    updateNodeData,
    deleteNode,
    setSelectedNode,
  } = useFlowStore()

  const { getToken } = useAuth()

  const [localData, setLocalData] = useState<Record<string, any>>({})
  const [token,     setToken]     = useState<string | null>(null)

  // Get auth token once
  useEffect(() => {
    getToken().then((t) => setToken(t))
  }, [])

  // Sync local state when selected node changes
  useEffect(() => {
    if (selectedNode) {
      setLocalData({ ...(selectedNode.data as any) })
    }
  }, [selectedNode?.id])

  if (!selectedNode) return null

  const update = (field: string, value: any) => {
    setLocalData((prev) => ({ ...prev, [field]: value }))
    updateNodeData(selectedNode.id, { [field]: value })
  }

  const d = localData

  return (
    <div
      className="w-72 bg-gray-900 border-l border-gray-800 flex flex-col h-full overflow-hidden shrink-0"
      onMouseDown={stop} onClick={stop} onKeyDown={stop} onKeyUp={stop}
    >
      {/* ── Header ─────────────────────────── */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        <div>
          <p className="text-sm font-bold text-white">{d.label || "Node"}</p>
          <p className="text-xs text-gray-500 capitalize mt-0.5">
            {selectedNode.type} node
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onMouseDown={stop}
            onClick={(e) => { stop(e); deleteNode(selectedNode.id); setSelectedNode(null) }}
            className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <Trash2 size={14} />
          </button>
          <button
            onMouseDown={stop}
            onClick={(e) => { stop(e); setSelectedNode(null) }}
            className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* ── Config Fields ───────────────────── */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* ════ TRIGGER ════════════════════ */}
        {selectedNode.type === "trigger" && (
          <>
            {d.nodeType === "manual" && (
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-xs text-blue-400">
                This workflow starts when you click <strong>Run</strong> or call the API manually.
              </div>
            )}

            {d.nodeType === "schedule" && (
              <Field label="Cron Expression">
                <Input
                  value={d.cron || ""}
                  onChange={(v) => update("cron", v)}
                  placeholder="0 9 * * *"
                  className="font-mono"
                />
                <div className="mt-2 space-y-1 text-xs text-gray-600">
                  <p>Every minute: <span className="font-mono text-gray-400">* * * * *</span></p>
                  <p>Daily 9am:    <span className="font-mono text-gray-400">0 9 * * *</span></p>
                  <p>Every Monday: <span className="font-mono text-gray-400">0 0 * * 1</span></p>
                  <p>Every hour:   <span className="font-mono text-gray-400">0 * * * *</span></p>
                </div>
              </Field>
            )}

            {d.nodeType === "webhook" && (
              <Field label="Your Webhook URL">
                <div className="bg-gray-800 rounded-xl p-3 text-xs text-blue-400 font-mono break-all">
                  POST /api/flow/webhook/YOUR_ORG/WORKFLOW_ID
                </div>
                <Hint>Send a POST request to this URL to trigger the workflow</Hint>
              </Field>
            )}

            {d.nodeType === "email" && (
              <Field label="Filter by sender (optional)">
                <Input
                  value={d.filter || ""}
                  onChange={(v) => update("filter", v)}
                  placeholder="boss@company.com"
                />
                <Hint>Only trigger when email comes from this address</Hint>
              </Field>
            )}

            {d.nodeType === "new_order" && (
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-xs text-blue-400">
                Triggers automatically when a new order is placed in NexaStore.
              </div>
            )}
          </>
        )}

        {/* ════ AI NODES ═══════════════════ */}
        {selectedNode.type === "ai" && (
          <>
            <Field label="AI Model">
              <Select
                value={d.model || "llama-3.3-70b-versatile"}
                onChange={(v) => update("model", v)}
              >
                <optgroup label="Groq (Fastest — Free)">
                  <option value="llama-3.3-70b-versatile">Llama 3.3 70B — Best quality</option>
                  <option value="mixtral-8x7b-32768">Mixtral 8x7B — Good for classification</option>
                  <option value="llama-3.1-8b-instant">Llama 3.1 8B — Fastest</option>
                </optgroup>
                <optgroup label="Google (Free)">
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash — Latest</option>
                </optgroup>
              </Select>
            </Field>

            <Field label="Prompt">
              <Textarea
                rows={5}
                value={d.prompt || ""}
                onChange={(v) => update("prompt", v)}
                placeholder="Write a welcome email for {{name}} from {{company}}. Keep it short and friendly."
              />
            </Field>

            <VarHint vars={["name", "email", "company", "message", "trigger.name", "ai_result"]} />

            <Field label="Save result as">
              <Input
                value={d.outputVar || "ai_result"}
                onChange={(v) => update("outputVar", v)}
                placeholder="ai_result"
                className="font-mono"
              />
              <Hint>Use this in next nodes as {`{{${d.outputVar || "ai_result"}}}`}</Hint>
            </Field>

            {d.nodeType === "ai_classify" && (
              <Field label="Categories (comma separated)">
                <Input
                  value={d.categories || "positive, negative, neutral"}
                  onChange={(v) => update("categories", v)}
                  placeholder="hot lead, warm lead, cold lead"
                />
              </Field>
            )}

            {d.nodeType === "ai_extract" && (
              <Field label="Fields to extract (comma separated)">
                <Input
                  value={d.fields || "name, email, phone"}
                  onChange={(v) => update("fields", v)}
                  placeholder="name, email, company, phone"
                />
                <Hint>AI will extract these fields from the input text</Hint>
              </Field>
            )}

            {d.nodeType === "ai_translate" && (
              <Field label="Translate to">
                <Select
                  value={d.targetLanguage || "Spanish"}
                  onChange={(v) => update("targetLanguage", v)}
                >
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                  <option>Hindi</option>
                  <option>Tamil</option>
                  <option>Arabic</option>
                  <option>Japanese</option>
                  <option>Chinese</option>
                  <option>Portuguese</option>
                </Select>
              </Field>
            )}

            {d.nodeType === "ai_sentiment" && (
              <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl p-3 text-xs text-violet-400">
                Returns: sentiment (positive/negative/neutral), score (0-1), and reason.
                Use as {`{{ai_result.sentiment}}`}
              </div>
            )}
          </>
        )}

        {/* ════ GMAIL ══════════════════════ */}
        {selectedNode.type === "action" && d.nodeType === "gmail_send" && (
          <>
            <Field label="Send to">
              <Input
                value={d.to || ""}
                onChange={(v) => update("to", v)}
                placeholder="{{email}} or fixed@gmail.com"
              />
              <Hint>Use {"{{email}}"} to send to the trigger email</Hint>
            </Field>

            <Field label="Subject">
              <Input
                value={d.subject || ""}
                onChange={(v) => update("subject", v)}
                placeholder="Welcome {{name}}!"
              />
            </Field>

            <Field label="Body">
              <Textarea
                rows={5}
                value={d.body || ""}
                onChange={(v) => update("body", v)}
                placeholder={"{{ai_result}}\n\nOr write your own message here.\nUse {{name}}, {{company}} etc."}
              />
            </Field>

            <Field label="CC (optional)">
              <Input
                value={d.cc || ""}
                onChange={(v) => update("cc", v)}
                placeholder="manager@company.com"
              />
            </Field>

            <VarHint vars={["email", "name", "ai_result", "company"]} />
          </>
        )}

        {/* ════ GOOGLE SHEETS — SMART ══════ */}
        {selectedNode.type === "action" && d.nodeType === "google_sheets" && (
          <>
            <Field label="Your Google Sheet">
              <SheetPicker
                value={d.spreadsheetId || ""}
                token={token}
                onChange={(id, name) => {
                  update("spreadsheetId", id)
                  update("sheetName", name)
                }}
              />
            </Field>

            {d.spreadsheetId && (
              <>
                <Field label="Operation">
                  <Select
                    value={d.operation || "append"}
                    onChange={(v) => update("operation", v)}
                  >
                    <option value="append">Add a new row</option>
                    <option value="read">Read existing rows</option>
                  </Select>
                </Field>

                {d.operation !== "read" && (
                  <Field label="What to log (one per line)">
                    <Textarea
                      rows={5}
                      value={d.columnsText || "{{name}}\n{{email}}\n{{company}}\n{{ai_result}}\n{{now}}"}
                      onChange={(v) => {
                        update("columnsText", v)
                        update("columns", v.split("\n").filter(Boolean))
                      }}
                      placeholder={"{{name}}\n{{email}}\n{{ai_result}}\n{{now}}"}
                    />
                    <Hint>Each line = one column. Use variables like {"{{name}}"}</Hint>
                  </Field>
                )}

                {d.operation === "read" && (
                  <Field label="Save result as">
                    <Input
                      value={d.outputVar || "sheets_data"}
                      onChange={(v) => update("outputVar", v)}
                      placeholder="sheets_data"
                      className="font-mono"
                    />
                  </Field>
                )}
              </>
            )}
          </>
        )}

        {/* ════ GOOGLE CALENDAR ════════════ */}
        {selectedNode.type === "action" && d.nodeType === "google_calendar" && (
          <>
            <Field label="Event Title">
              <Input
                value={d.title || ""}
                onChange={(v) => update("title", v)}
                placeholder="Call with {{name}}"
              />
            </Field>

            <Field label="When">
              <Select
                value={d.when || "tomorrow_9am"}
                onChange={(v) => update("when", v)}
              >
                <option value="tomorrow_9am">Tomorrow at 9am</option>
                <option value="next_monday">Next Monday at 9am</option>
                <option value="in_1_hour">In 1 hour</option>
                <option value="in_24_hours">In 24 hours</option>
                <option value="custom">Custom date/time</option>
              </Select>
            </Field>

            {d.when === "custom" && (
              <Field label="Start Date & Time">
                <Input
                  type="datetime-local"
                  value={d.startTime || ""}
                  onChange={(v) => update("startTime", v)}
                />
              </Field>
            )}

            <Field label="Duration">
              <Select
                value={String(d.duration || "60")}
                onChange={(v) => update("duration", Number(v))}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2 hours</option>
              </Select>
            </Field>

            <Field label="Invite attendee">
              <Input
                value={d.attendees || ""}
                onChange={(v) => update("attendees", v)}
                placeholder="{{email}}"
              />
              <Hint>They'll get a calendar invite automatically</Hint>
            </Field>

            <Field label="Description (optional)">
              <Textarea
                rows={2}
                value={d.description || ""}
                onChange={(v) => update("description", v)}
                placeholder="{{ai_result}}"
              />
            </Field>
          </>
        )}

        {/* ════ YOUTUBE ════════════════════ */}
        {selectedNode.type === "action" && d.nodeType === "youtube_upload" && (
          <>
            <Field label="Video Title">
              <Input
                value={d.title || ""}
                onChange={(v) => update("title", v)}
                placeholder="{{ai_result}}"
              />
            </Field>
            <Field label="Description">
              <Textarea
                rows={3}
                value={d.description || ""}
                onChange={(v) => update("description", v)}
                placeholder="Video about {{company}}..."
              />
            </Field>
            <Field label="Tags">
              <Input
                value={d.tags || ""}
                onChange={(v) => update("tags", v)}
                placeholder="business, ai, tutorial"
              />
            </Field>
            <Field label="Publish">
              <Select
                value={d.publishWhen || "now"}
                onChange={(v) => update("publishWhen", v)}
              >
                <option value="now">Publish immediately</option>
                <option value="tomorrow_9am">Tomorrow at 9am</option>
                <option value="next_monday">Next Monday</option>
                <option value="custom">Custom time</option>
              </Select>
            </Field>
            {d.publishWhen === "custom" && (
              <Field label="Publish at">
                <Input
                  type="datetime-local"
                  value={d.publishAt || ""}
                  onChange={(v) => update("publishAt", v)}
                />
              </Field>
            )}
            <Field label="Video file path (server)">
              <Input
                value={d.videoPath || ""}
                onChange={(v) => update("videoPath", v)}
                placeholder="/uploads/video.mp4"
              />
              <Hint>Path to video file on the server</Hint>
            </Field>
          </>
        )}

        {/* ════ SLACK ══════════════════════ */}
        {/* {selectedNode.type === "action" && d.nodeType === "slack_post" && (
          <>
            <Field label="Slack Webhook URL">
              <Input
                value={d.webhookUrl || ""}
                onChange={(v) => update("webhookUrl", v)}
                placeholder="https://hooks.slack.com/services/xxx"
              />
            </Field>
            <a
              href="https://api.slack.com/apps"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 -mt-2"
            >
              <ExternalLink size={11} />
              Get your Slack webhook URL
            </a>
            <Field label="Channel">
              <Input
                value={d.channel || "#general"}
                onChange={(v) => update("channel", v)}
                placeholder="#sales or #general"
              />
            </Field>
            <Field label="Message">
              <Textarea
                rows={3}
                value={d.message || ""}
                onChange={(v) => update("message", v)}
                placeholder="New lead: {{name}} from {{company}} 🎉"
              />
            </Field>
            <VarHint vars={["name", "email", "company", "ai_result"]} />
          </>
        )} */}
        {/* ════ TELEGRAM ═══════════════════ */}
{selectedNode.type === "action" && d.nodeType === "telegram_send" && (
  <>
    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-xs text-blue-400">
      <p className="font-semibold mb-1">Setup Telegram Bot:</p>
      <ol className="space-y-0.5 list-decimal list-inside text-blue-300">
        <li>Open Telegram → Search @BotFather</li>
        <li>Send /newbot → follow steps</li>
        <li>Copy token → add to .env</li>
        <li>Message your bot → get Chat ID</li>
      </ol>
    </div>

    <Field label="Bot Token (or set in .env)">
      <Input
        value={d.botToken || ""}
        onChange={(v) => update("botToken", v)}
        placeholder="Leave empty to use TELEGRAM_BOT_TOKEN from .env"
      />
    </Field>

    <Field label="Chat ID">
      <Input
        value={d.chatId || ""}
        onChange={(v) => update("chatId", v)}
        placeholder="123456789"
      />
    </Field>

    <button
      type="button"
      onMouseDown={stop}
      onClick={(e) => {
        stop(e)
        const t = d.botToken || ""
        if (!t) {
          alert(
            "Enter bot token first, then click again to find your Chat ID"
          )
          return
        }
        window.open(
          `https://api.telegram.org/bot${t}/getUpdates`,
          "_blank"
        )
      }}
      className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors"
    >
      <ExternalLink size={11} />
      Click to find my Chat ID
    </button>

    <Field label="Message">
      <Textarea
        rows={3}
        value={d.message || ""}
        onChange={(v) => update("message", v)}
        placeholder="Hello {{name}}! Welcome to {{company}} 🎉"
      />
    </Field>

    <VarHint vars={["name", "email", "company", "ai_result"]} />
  </>
)}

{/* ════ DISCORD ════════════════════ */}
{selectedNode.type === "action" && d.nodeType === "discord_post" && (
  <>
    <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3 text-xs text-indigo-400">
      <p className="font-semibold mb-1">Get Discord Webhook:</p>
      <ol className="space-y-0.5 list-decimal list-inside text-indigo-300">
        <li>Open your Discord server</li>
        <li>Click ⚙️ next to any channel</li>
        <li>Integrations → Webhooks</li>
        <li>New Webhook → Copy URL</li>
      </ol>
    </div>

    <Field label="Discord Webhook URL">
      <Input
        value={d.webhookUrl || ""}
        onChange={(v) => update("webhookUrl", v)}
        placeholder="https://discord.com/api/webhooks/xxx/xxx"
      />
    </Field>

    <Field label="Title (shows as embed header)">
      <Input
        value={d.title || ""}
        onChange={(v) => update("title", v)}
        placeholder="New signup: {{name}}"
      />
    </Field>

    <Field label="Message">
      <Textarea
        rows={3}
        value={d.message || ""}
        onChange={(v) => update("message", v)}
        placeholder="{{name}} from {{company}} just joined! 🚀"
      />
    </Field>

    <Field label="Bot Name">
      <Input
        value={d.username || "NexaFlow"}
        onChange={(v) => update("username", v)}
        placeholder="NexaFlow"
      />
    </Field>

    <VarHint vars={["name", "email", "company", "ai_result"]} />

    {/* Test button */}
    {d.webhookUrl && (
      <button
        type="button"
        onMouseDown={stop}
        onClick={async (e) => {
          stop(e)
          try {
            await fetch(d.webhookUrl, {
              method:  "POST",
              headers: { "Content-Type": "application/json" },
              body:    JSON.stringify({
                content:  "✅ NexaFlow connected successfully!",
                username: "NexaFlow",
              }),
            })
            alert("✅ Test message sent to Discord!")
          } catch {
            alert("❌ Failed. Check webhook URL")
          }
        }}
        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-medium transition-colors"
      >
        Send Test Message to Discord
      </button>
    )}
  </>
)}

        {/* ════ TEAMS ══════════════════════ */}
        {selectedNode.type === "action" && d.nodeType === "teams_message" && (
          <>
            <Field label="Teams Incoming Webhook URL">
              <Input
                value={d.webhookUrl || ""}
                onChange={(v) => update("webhookUrl", v)}
                placeholder="https://outlook.office.com/webhook/..."
              />
            </Field>
            <a
              href="https://learn.microsoft.com/en-us/microsoftteams/platform/webhooks-and-connectors/how-to/add-incoming-webhook"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 -mt-2"
            >
              <ExternalLink size={11} />
              How to get Teams webhook
            </a>
            <Field label="Title">
              <Input
                value={d.title || "NexaFlow Alert"}
                onChange={(v) => update("title", v)}
                placeholder="New lead from {{company}}"
              />
            </Field>
            <Field label="Message">
              <Textarea
                rows={3}
                value={d.message || ""}
                onChange={(v) => update("message", v)}
                placeholder="{{name}} ({{email}}) submitted a form"
              />
            </Field>
          </>
        )}

        {/* ════ HTTP REQUEST ═══════════════ */}
        {selectedNode.type === "action" && d.nodeType === "http_request" && (
          <>
            <Field label="URL">
              <Input
                value={d.url || ""}
                onChange={(v) => update("url", v)}
                placeholder="https://api.yourapp.com/webhook"
              />
            </Field>
            <Field label="Method">
              <Select value={d.method || "POST"} onChange={(v) => update("method", v)}>
                <option>GET</option>
                <option>POST</option>
                <option>PUT</option>
                <option>PATCH</option>
                <option>DELETE</option>
              </Select>
            </Field>
            <Field label="Request Body (JSON)">
              <Textarea
                rows={4}
                value={d.body || ""}
                onChange={(v) => update("body", v)}
                placeholder={'{\n  "name": "{{name}}",\n  "email": "{{email}}"\n}'}
              />
            </Field>
            <VarHint vars={["name", "email", "company", "ai_result"]} />
          </>
        )}

        {/* ════ IF CONDITION ═══════════════ */}
        {selectedNode.type === "logic" && d.nodeType === "if_condition" && (
          <>
            <Field label="Check this value">
              <Input
                value={d.leftValue || ""}
                onChange={(v) => update("leftValue", v)}
                placeholder="{{ai_result}} or {{name}}"
              />
            </Field>
            <Field label="Condition">
              <Select value={d.operator || "equals"} onChange={(v) => update("operator", v)}>
                <option value="equals">equals</option>
                <option value="not_equals">does not equal</option>
                <option value="contains">contains</option>
                <option value="not_contains">does not contain</option>
                <option value="greater_than">is greater than</option>
                <option value="less_than">is less than</option>
                <option value="exists">exists (not empty)</option>
              </Select>
            </Field>
            <Field label="Compare with">
              <Input
                value={d.rightValue || ""}
                onChange={(v) => update("rightValue", v)}
                placeholder="hot"
              />
            </Field>
            <div className="bg-gray-800 rounded-xl p-3 text-xs text-gray-500 space-y-1">
              <p className="text-gray-400 font-medium">How branches work:</p>
              <p>✅ <span className="text-green-400">True</span> → left bottom handle</p>
              <p>❌ <span className="text-red-400">False</span> → right bottom handle</p>
            </div>
          </>
        )}

        {/* ════ WAIT ═══════════════════════ */}
        {selectedNode.type === "logic" && d.nodeType === "wait" && (
          <>
            <Field label="Wait for">
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={d.duration || 5}
                  onChange={(v) => update("duration", Number(v))}
                  placeholder="5"
                  className="flex-1"
                />
                <Select value={d.unit || "seconds"} onChange={(v) => update("unit", v)}>
                  <option value="seconds">Seconds</option>
                  <option value="minutes">Minutes</option>
                  <option value="hours">Hours</option>
                </Select>
              </div>
            </Field>
            <Hint>Max 30 seconds in free tier to prevent timeouts</Hint>
          </>
        )}

        {/* ════ NEXAOS NODES ═══════════════ */}
        {selectedNode.type === "action" && d.nodeType === "create_contact" && (
          <>
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-3 text-xs text-cyan-400 mb-2">
              Automatically adds a contact to NexaCRM
            </div>
            <Field label="First Name">
              <Input value={d.firstName || ""} onChange={(v) => update("firstName", v)} placeholder="{{name}}" />
            </Field>
            <Field label="Email">
              <Input value={d.email || ""} onChange={(v) => update("email", v)} placeholder="{{email}}" />
            </Field>
            <Field label="Company">
              <Input value={d.company || ""} onChange={(v) => update("company", v)} placeholder="{{company}}" />
            </Field>
            <Field label="Lead Status">
              <Select value={d.status || "lead"} onChange={(v) => update("status", v)}>
                <option value="lead">Lead</option>
                <option value="prospect">Prospect</option>
                <option value="customer">Customer</option>
              </Select>
            </Field>
            <VarHint vars={["name", "email", "company"]} />
          </>
        )}

        {selectedNode.type === "action" && d.nodeType === "create_ticket" && (
          <>
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-xs text-yellow-400 mb-2">
              Creates a support ticket in NexaDesk
            </div>
            <Field label="Title">
              <Input value={d.title || ""} onChange={(v) => update("title", v)} placeholder="Issue from {{name}}" />
            </Field>
            <Field label="Description">
              <Textarea rows={3} value={d.description || ""} onChange={(v) => update("description", v)} placeholder="{{message}}" />
            </Field>
            <Field label="Priority">
              <Select value={d.priority || "medium"} onChange={(v) => update("priority", v)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </Field>
            <Field label="Customer Email">
              <Input value={d.customerEmail || ""} onChange={(v) => update("customerEmail", v)} placeholder="{{email}}" />
            </Field>
          </>
        )}

        {selectedNode.type === "action" && d.nodeType === "create_invoice" && (
          <>
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 text-xs text-orange-400 mb-2">
              Creates an invoice in NexaBooks
            </div>
            <Field label="Client Name">
              <Input value={d.clientName || ""} onChange={(v) => update("clientName", v)} placeholder="{{name}}" />
            </Field>
            <Field label="Client Email">
              <Input value={d.clientEmail || ""} onChange={(v) => update("clientEmail", v)} placeholder="{{email}}" />
            </Field>
            <Field label="Amount">
              <Input type="number" value={d.amount || ""} onChange={(v) => update("amount", v)} placeholder="1000" />
            </Field>
          </>
        )}

        {/* ════ NOTIFICATION ═══════════════ */}
        {d.nodeType === "notification" && (
          <>
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-3 text-xs text-gray-400 mb-2">
              Logs a message to the execution log. Useful for debugging.
            </div>
            <Field label="Log Message">
              <Textarea
                rows={2}
                value={d.message || ""}
                onChange={(v) => update("message", v)}
                placeholder="Done! Email sent to {{gmail_to}} ✅"
              />
            </Field>
            <VarHint vars={["gmail_to", "ai_result", "name", "_lastNode"]} />
          </>
        )}

      </div>
    </div>
  )
}
