
// "use client"
// import { useState }     from "react"
// import { useFlowStore } from "./store/flowStore"
// import { useAuth }      from "@/context/AuthContext"
// import {
//   Play, Save, Trash2, ChevronLeft,
//   Loader2, X, Plus, FlaskConical,
// } from "lucide-react"
// import Link  from "next/link"
// import toast from "react-hot-toast"

// const stop = (e: any) => e.stopPropagation()

// export default function FlowToolbar() {
//   const {
//     workflowName, setWorkflowName,
//     isSaving,     setIsSaving,
//     isRunning,    setIsRunning,
//     workflowId,   setWorkflowId,
//     resetFlow,
//   } = useFlowStore()

//   const { getToken } = useAuth()

//   const [showTest,  setShowTest]  = useState(false)
//   const [testFields, setTestFields] = useState([
//     { key: "name",    value: "John Doe"          },
//     { key: "email",   value: "test@example.com"  },
//     { key: "company", value: "Acme Inc"           },
//     { key: "message", value: "Hello from NexaFlow"},
//   ])

//   const addField    = () => setTestFields([...testFields, { key: "", value: "" }])
//   const removeField = (i: number) => setTestFields(testFields.filter((_, idx) => idx !== i))
//   const updateField = (i: number, k: string, v: string) => {
//     const updated = [...testFields]
//     updated[i] = { ...updated[i], [k]: v }
//     setTestFields(updated)
//   }

//   const buildTriggerData = () => {
//     const data: Record<string, string> = {}
//     testFields.forEach(({ key, value }) => {
//       if (key.trim()) data[key.trim()] = value
//     })
//     return data
//   }

//   // ─── SAVE ──────────────────────────────────
//   const saveWorkflow = async () => {
//     // Always get fresh state directly from store
//     const state = useFlowStore.getState()
//     const { nodes, edges } = state

//     console.log("💾 Save called. Nodes:", nodes.length, "Edges:", edges.length)

//     if (!workflowName.trim()) {
//       toast.error("Enter a workflow name"); return
//     }
//     if (nodes.length === 0) {
//       toast.error("Add at least one node"); return
//     }

//     setIsSaving(true)
//     try {
//       const token = await getToken()

//       // Serialize nodes fully
//       const serializedNodes = nodes.map((n) => ({
//         id:       n.id,
//         type:     n.type,
//         position: { x: n.position.x, y: n.position.y },
//         data:     { ...n.data },
//       }))

//       const serializedEdges = edges.map((e) => ({
//         id:           e.id,
//         source:       e.source,
//         target:       e.target,
//         sourceHandle: e.sourceHandle || null,
//         targetHandle: e.targetHandle || null,
//       }))

//       const triggerNode = nodes.find((n) => n.type === "trigger")

//       const payload = {
//         name:        workflowName,
//         description: "",
//         enabled:     true,
//         stopOnError: false,
//         runCount:    0,
//         trigger: {
//           type:        triggerNode?.data?.nodeType || "manual",
//           nodeType:    triggerNode?.data?.nodeType || "manual",
//           ...(triggerNode?.data || {}),
//         },
//         actions: nodes
//           .filter((n) => n.type !== "trigger")
//           .map((n) => ({ ...n.data })),
//         canvas: {
//           nodes: serializedNodes,
//           edges: serializedEdges,
//         },
//       }

//       console.log("📦 Payload canvas:", {
//         nodes: payload.canvas.nodes.length,
//         edges: payload.canvas.edges.length,
//         nodeTypes: payload.canvas.nodes.map((n: any) => n.type + ":" + n.data?.nodeType),
//       })

//       const isUpdate = !!workflowId
//       const url      = isUpdate
//         ? `http://localhost:4009/api/flow/workflows/${workflowId}`
//         : "http://localhost:4009/api/flow/workflows"

//       const res  = await fetch(url, {
//         method:  isUpdate ? "PUT" : "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization:  `Bearer ${token}`,
//         },
//         body: JSON.stringify(payload),
//       })

//       const data = await res.json()
//       console.log("✅ Save response:", data)

//       if (data.success) {
//         if (!isUpdate && data.data?.id) setWorkflowId(data.data.id)
//         toast.success(`Saved! ${nodes.length} nodes, ${edges.length} edges ✅`)
//       } else {
//         toast.error("Save failed: " + (data.error || "unknown"))
//       }
//     } catch (err: any) {
//       console.error("Save error:", err)
//       toast.error("Error: " + err.message)
//     } finally {
//       setIsSaving(false)
//     }
//   }

//   // ─── RUN ───────────────────────────────────
//   const runWorkflow = async () => {
//     if (!workflowId) {
//       toast.error("Save the workflow first!"); return
//     }
//     setShowTest(true)
//   }

//   const executeRun = async () => {
//     setIsRunning(true)
//     setShowTest(false)
//     try {
//       const token       = await getToken()
//       const triggerData = buildTriggerData()

//       console.log("▶️ Running workflow:", workflowId)
//       console.log("📦 Trigger data:", triggerData)

//       const res = await fetch(
//         `http://localhost:4009/api/flow/workflows/${workflowId}/run`,
//         {
//           method:  "POST",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization:  `Bearer ${token}`,
//           },
//           body: JSON.stringify(triggerData),
//         }
//       )

//       const data = await res.json()
//       console.log("▶️ Run response:", data)

//       if (data.success) {
//         toast.success("Workflow running! Check logs in 5 seconds 🚀")
//       } else {
//         toast.error("Run failed: " + (data.error || "unknown"))
//       }
//     } catch (err: any) {
//       toast.error("Error: " + err.message)
//     } finally {
//       setTimeout(() => setIsRunning(false), 5000)
//     }
//   }

//   return (
//     <>
//       {/* ── TOOLBAR ───────────────────────────── */}
//       <div className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4 shrink-0 z-10">

//         {/* Left */}
//         <div className="flex items-center gap-3">
//           <Link
//             href="/dashboard/flow/workflows"
//             className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm"
//           >
//             <ChevronLeft size={16} />
//             Back
//           </Link>
//           <div className="w-px h-5 bg-gray-800" />
//           <input
//             type="text"
//             value={workflowName}
//             onChange={(e) => setWorkflowName(e.target.value)}
//             onKeyDown={stop}
//             onKeyUp={stop}
//             onKeyPress={stop}
//             className="bg-transparent text-white font-semibold text-sm focus:outline-none border-b border-transparent focus:border-gray-600 pb-0.5 min-w-48"
//             placeholder="Workflow name..."
//           />
//         </div>

//         {/* Right */}
//         <div className="flex items-center gap-2">
//           <span className="text-xs text-gray-600 mr-2">
//             {useFlowStore.getState().nodes.length} nodes ·{" "}
//             {useFlowStore.getState().edges.length} connections
//           </span>

//           <button
//             onClick={() => { if (confirm("Clear all?")) resetFlow() }}
//             className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
//           >
//             <Trash2 size={15} />
//           </button>

//           <button
//             onClick={saveWorkflow}
//             disabled={isSaving}
//             className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
//           >
//             {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
//             {isSaving ? "Saving..." : "Save"}
//           </button>

//           <button
//             onClick={runWorkflow}
//             disabled={isRunning}
//             className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
//           >
//             {isRunning ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
//             {isRunning ? "Running..." : "Run"}
//           </button>
//         </div>
//       </div>

//       {/* ── TEST DATA PANEL ───────────────────── */}
//       {showTest && (
//         <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
//           <div
//             className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md shadow-2xl"
//             onMouseDown={stop}
//             onKeyDown={stop}
//           >
//             {/* Header */}
//             <div className="flex items-center justify-between p-5 border-b border-gray-800">
//               <div className="flex items-center gap-3">
//                 <div className="w-8 h-8 bg-green-500/10 rounded-xl flex items-center justify-center">
//                   <FlaskConical size={16} className="text-green-400" />
//                 </div>
//                 <div>
//                   <p className="font-bold text-white">Test Data</p>
//                   <p className="text-xs text-gray-500 mt-0.5">
//                     Values for <span className="font-mono text-blue-400">{"{{trigger.key}}"}</span>
//                   </p>
//                 </div>
//               </div>
//               <button
//                 onClick={() => setShowTest(false)}
//                 className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-800 rounded-lg"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             {/* Fields */}
//             <div className="p-5 space-y-3 max-h-80 overflow-y-auto">
//               {testFields.map((field, i) => (
//                 <div key={i} className="flex gap-2 items-center">
//                   <input
//                     value={field.key}
//                     onChange={(e) => updateField(i, "key", e.target.value)}
//                     onKeyDown={stop}
//                     onKeyUp={stop}
//                     onKeyPress={stop}
//                     placeholder="key"
//                     className="w-28 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
//                       text-white text-sm font-mono placeholder-gray-600
//                       focus:outline-none focus:border-blue-500"
//                   />
//                   <span className="text-gray-600 text-sm">=</span>
//                   <input
//                     value={field.value}
//                     onChange={(e) => updateField(i, "value", e.target.value)}
//                     onKeyDown={stop}
//                     onKeyUp={stop}
//                     onKeyPress={stop}
//                     placeholder="value"
//                     className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
//                       text-white text-sm placeholder-gray-600
//                       focus:outline-none focus:border-blue-500"
//                   />
//                   <button
//                     onClick={() => removeField(i)}
//                     className="p-1.5 text-gray-600 hover:text-red-400 transition-colors"
//                   >
//                     <X size={14} />
//                   </button>
//                 </div>
//               ))}
//             </div>

//             {/* How it works */}
//             <div className="px-5 pb-3">
//               <div className="bg-gray-800 rounded-xl p-3 text-xs text-gray-500">
//                 <p className="font-semibold text-gray-400 mb-1">How to use:</p>
//                 <p>Key: <span className="font-mono text-blue-400">name</span> → use as <span className="font-mono text-blue-400">{"{{trigger.name}}"}</span> in nodes</p>
//                 <p className="mt-0.5">Key: <span className="font-mono text-blue-400">email</span> → use as <span className="font-mono text-blue-400">{"{{trigger.email}}"}</span></p>
//               </div>
//             </div>

//             {/* Footer */}
//             <div className="flex gap-3 p-5 pt-2">
//               <button
//                 onClick={addField}
//                 className="flex items-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-sm transition-colors"
//               >
//                 <Plus size={14} />
//                 Add Field
//               </button>
//               <button
//                 onClick={executeRun}
//                 className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors"
//               >
//                 <Play size={15} />
//                 Run Workflow
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   )
// }
"use client"
import { useState, useEffect }  from "react"
import { useFlowStore }         from "./store/flowStore"
import { useAuth }              from "@/context/AuthContext"
import {
  Play, Save, Trash2, ChevronLeft,
  Loader2, X, Plus, FlaskConical,
  Sparkles, Info,
} from "lucide-react"
import Link  from "next/link"
import toast from "react-hot-toast"

const stop = (e: any) => e.stopPropagation()

// ─── Extract all {{variables}} from node data ──
const extractVariables = (nodes: any[]): string[] => {
  const vars = new Set<string>()
  const regex = /\{\{([^}]+)\}\}/g

  nodes.forEach((node) => {
    if (node.type === "trigger") return
    const data = JSON.stringify(node.data || {})
    let match
    while ((match = regex.exec(data)) !== null) {
      const key = match[1].trim()
      // Only include trigger variables (not ai_result etc)
      if (key.startsWith("trigger.") || [
        "name", "email", "company", "message",
        "phone", "subject", "body",
      ].includes(key)) {
        vars.add(key.replace("trigger.", ""))
      }
    }
  })

  return Array.from(vars)
}

// ─── Get variable suggestions based on node types ──
const getSmartSuggestions = (nodes: any[]): Record<string, string> => {
  const suggestions: Record<string, string> = {}

  nodes.forEach((node) => {
    const nodeType = node.data?.nodeType || ""
    const data     = node.data || {}

    // Gmail node → suggest email
    if (nodeType === "gmail_send") {
      if (data.to?.includes("{{email}}") || data.to?.includes("{{trigger.email}}")) {
        suggestions["email"] = "recipient@example.com"
      }
      if (data.subject?.includes("{{name}}")) {
        suggestions["name"] = ""
      }
    }

    // Telegram node → suggest name
    if (nodeType === "telegram_send") {
      suggestions["name"] = suggestions["name"] || ""
    }

    // Discord node
    if (nodeType === "discord_post") {
      suggestions["name"]    = suggestions["name"]    || ""
      suggestions["company"] = suggestions["company"] || ""
    }

    // HTTP node
    if (nodeType === "http_request") {
      try {
        const body = JSON.parse(data.body || "{}")
        Object.keys(body).forEach((k) => {
          if (typeof body[k] === "string" && body[k].startsWith("{{")) {
            const varName = body[k].replace(/[{}]/g, "").replace("trigger.", "")
            suggestions[varName] = ""
          }
        })
      } catch {}
    }

    // AI node → scan prompt
    if (node.type === "ai") {
      const prompt = data.prompt || ""
      const matches = prompt.matchAll(/\{\{([^}]+)\}\}/g)
      for (const m of matches) {
        const key = m[1].trim().replace("trigger.", "")
        if (!key.includes("ai_") && !key.includes("gmail_")) {
          suggestions[key] = suggestions[key] || ""
        }
      }
    }
  })

  return suggestions
}

export default function FlowToolbar() {
  const {
    workflowName, setWorkflowName,
    isSaving,     setIsSaving,
    isRunning,    setIsRunning,
    workflowId,   setWorkflowId,
    resetFlow,
  } = useFlowStore()

  const { getToken } = useAuth()

  const [showTest,    setShowTest]    = useState(false)
  const [testFields,  setTestFields]  = useState<{ key: string; value: string }[]>([])
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [nodeHints,   setNodeHints]   = useState<Record<string, string[]>>({})

  // ─── Auto detect variables when panel opens ────
  useEffect(() => {
    if (!showTest) return

    const { nodes } = useFlowStore.getState()

    // Extract variables from nodes
    const detected  = extractVariables(nodes)
    const smart     = getSmartSuggestions(nodes)

    // Merge detected + smart suggestions
    const allKeys = new Set([...detected, ...Object.keys(smart)])

    // Build initial fields — empty values, user fills them
    const fields = Array.from(allKeys).map((key) => ({
      key,
      value: "", // Always empty — user fills their own data
    }))

    // If no variables detected, show basic fields
    if (fields.length === 0) {
      setTestFields([
        { key: "name",    value: "" },
        { key: "email",   value: "" },
        { key: "message", value: "" },
      ])
    } else {
      setTestFields(fields)
    }

    // Build node hints — which node uses which variable
    const hints: Record<string, string[]> = {}
    nodes.forEach((node) => {
      if (node.type === "trigger") return
      const data = JSON.stringify(node.data || {})
      const regex = /\{\{([^}]+)\}\}/g
      let match
      while ((match = regex.exec(data)) !== null) {
        const key = match[1].trim().replace("trigger.", "")
        if (!key.includes("ai_") && !key.includes("gmail_") && !key.includes("telegram_")) {
          if (!hints[key]) hints[key] = []
          const label = node.data?.label || node.type
          if (!hints[key].includes(label)) {
            hints[key].push(label)
          }
        }
      }
    })
    setNodeHints(hints)

    // Suggestions for autocomplete
    setSuggestions(Array.from(allKeys))

  }, [showTest])

  const addField = () => {
    setTestFields([...testFields, { key: "", value: "" }])
  }

  const removeField = (i: number) => {
    setTestFields(testFields.filter((_, idx) => idx !== i))
  }

  const updateField = (i: number, k: string, v: string) => {
    const updated = [...testFields]
    updated[i]    = { ...updated[i], [k]: v }
    setTestFields(updated)
  }

  const buildTriggerData = () => {
    const data: Record<string, string> = {}
    testFields.forEach(({ key, value }) => {
      if (key.trim()) data[key.trim()] = value
    })
    return data
  }

  // ─── Validate fields ───────────────────────────
  const validateFields = () => {
    const empty = testFields.filter((f) => f.key.trim() && !f.value.trim())
    if (empty.length > 0) {
      const keys = empty.map((f) => f.key).join(", ")
      toast.error(`Please fill in: ${keys}`)
      return false
    }
    return true
  }

  // ─── Save workflow ─────────────────────────────
  const saveWorkflow = async () => {
    const { nodes, edges } = useFlowStore.getState()

    if (!workflowName.trim()) {
      toast.error("Enter a workflow name")
      return
    }
    if (nodes.length === 0) {
      toast.error("Add at least one node")
      return
    }

    setIsSaving(true)
    try {
      const token       = await getToken()
      const triggerNode = nodes.find((n) => n.type === "trigger")

      const payload = {
        name:        workflowName,
        enabled:     true,
        stopOnError: false,
        trigger:     triggerNode?.data || { type: "manual", nodeType: "manual" },
        actions:     nodes.filter((n) => n.type !== "trigger").map((n) => n.data),
        canvas: {
          nodes: nodes.map((n) => ({
            id:       n.id,
            type:     n.type,
            position: n.position,
            data:     n.data,
          })),
          edges: edges.map((e) => ({
            id:           e.id,
            source:       e.source,
            target:       e.target,
            sourceHandle: e.sourceHandle || null,
            targetHandle: e.targetHandle || null,
            animated:     true,
          })),
        },
      }

      const isUpdate = !!workflowId
      const url      = isUpdate
        ? `http://localhost:4009/api/flow/workflows/${workflowId}`
        : "http://localhost:4009/api/flow/workflows"

      const res  = await fetch(url, {
        method:  isUpdate ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (data.success) {
        if (!isUpdate && data.data?.id) setWorkflowId(data.data.id)
        toast.success(`Saved! ${nodes.length} nodes ✅`)
      } else {
        toast.error("Save failed: " + (data.error || "unknown"))
      }
    } catch (err: any) {
      toast.error("Error: " + err.message)
    } finally {
      setIsSaving(false)
    }
  }

  // ─── Run workflow ──────────────────────────────
  const runWorkflow = async () => {
    if (!workflowId) {
      toast.error("Save the workflow first!")
      return
    }
    setShowTest(true)
  }

  const executeRun = async () => {
    if (!validateFields()) return

    setIsRunning(true)
    setShowTest(false)

    try {
      const token       = await getToken()
      const triggerData = buildTriggerData()

      const res = await fetch(
        `http://localhost:4009/api/flow/workflows/${workflowId}/run`,
        {
          method:  "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify(triggerData),
        }
      )

      const data = await res.json()
      if (data.success) {
        toast.success("Workflow running! 🚀")
      } else {
        toast.error(data.error || "Run failed")
      }
    } catch (err: any) {
      toast.error("Error: " + err.message)
    } finally {
      setTimeout(() => setIsRunning(false), 5000)
    }
  }

  return (
    <>
      {/* ── TOOLBAR ───────────────────────────── */}
      <div className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4 shrink-0 z-10">

        {/* Left */}
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/flow/workflows"
            className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm"
          >
            <ChevronLeft size={16} />
            Back
          </Link>
          <div className="w-px h-5 bg-gray-800" />
          <input
            type="text"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            onKeyDown={stop}
            onKeyUp={stop}
            className="bg-transparent text-white font-semibold text-sm focus:outline-none border-b border-transparent focus:border-gray-600 pb-0.5 min-w-48"
            placeholder="Workflow name..."
          />
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => { if (confirm("Clear all nodes?")) resetFlow() }}
            className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <Trash2 size={15} />
          </button>

          <button
            onClick={saveWorkflow}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {isSaving
              ? <Loader2 size={14} className="animate-spin" />
              : <Save size={14} />
            }
            {isSaving ? "Saving..." : "Save"}
          </button>

          <button
            onClick={runWorkflow}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {isRunning
              ? <Loader2 size={14} className="animate-spin" />
              : <Play size={14} />
            }
            {isRunning ? "Running..." : "Run"}
          </button>
        </div>
      </div>

      {/* ── TEST DATA PANEL ───────────────────── */}
      {showTest && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div
            className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg shadow-2xl"
            onMouseDown={stop}
            onKeyDown={stop}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-green-500/10 rounded-xl flex items-center justify-center">
                  <FlaskConical size={17} className="text-green-400" />
                </div>
                <div>
                  <p className="font-bold text-white">Test Data</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Fill in values for your workflow variables
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowTest(false)}
                className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-800 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            {/* Info banner */}
            <div className="mx-5 mt-4 bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 flex gap-2">
              <Info size={14} className="text-blue-400 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-300">
                <p className="font-medium mb-0.5">These values replace variables in your nodes</p>
                <p className="text-blue-400/70">
                  e.g. value for <span className="font-mono">name</span> replaces{" "}
                  <span className="font-mono">{"{{name}}"}</span> and{" "}
                  <span className="font-mono">{"{{trigger.name}}"}</span>
                </p>
              </div>
            </div>

            {/* Fields */}
            <div className="p-5 space-y-3 max-h-72 overflow-y-auto">
              {testFields.length === 0 ? (
                <p className="text-center text-gray-500 text-sm py-4">
                  No variables detected. Add fields manually.
                </p>
              ) : (
                testFields.map((field, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex gap-2 items-center">
                      {/* Key input */}
                      <input
                        value={field.key}
                        onChange={(e) => updateField(i, "key", e.target.value)}
                        onKeyDown={stop}
                        onKeyUp={stop}
                        onKeyPress={stop}
                        placeholder="variable name"
                        className="w-32 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl
                          text-white text-sm font-mono placeholder-gray-600
                          focus:outline-none focus:border-blue-500"
                      />
                      <span className="text-gray-600 text-sm">=</span>
                      {/* Value input */}
                      <input
                        value={field.value}
                        onChange={(e) => updateField(i, "value", e.target.value)}
                        onKeyDown={stop}
                        onKeyUp={stop}
                        onKeyPress={stop}
                        placeholder={
                          field.key === "email"   ? "your@email.com"    :
                          field.key === "name"    ? "Your Name"         :
                          field.key === "phone"   ? "+91 98765 43210"   :
                          field.key === "company" ? "Your Company"      :
                          field.key === "message" ? "Your message here" :
                          "Enter value..."
                        }
                        className={`flex-1 px-3 py-2 bg-gray-800 border rounded-xl
                          text-white text-sm placeholder-gray-600
                          focus:outline-none focus:border-blue-500 transition-colors ${
                            field.value
                              ? "border-gray-600"
                              : "border-yellow-500/40"
                          }`}
                      />
                      <button
                        onMouseDown={stop}
                        onClick={() => removeField(i)}
                        className="p-1.5 text-gray-600 hover:text-red-400 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>

                    {/* Show which nodes use this variable */}
                    {nodeHints[field.key] && nodeHints[field.key].length > 0 && (
                      <div className="flex items-center gap-1.5 ml-36 pl-2">
                        <span className="text-xs text-gray-600">Used in:</span>
                        {nodeHints[field.key].map((label) => (
                          <span
                            key={label}
                            className="text-xs px-1.5 py-0.5 bg-gray-800 text-gray-400 rounded-md"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex gap-3 p-5 pt-0">
              <button
                onMouseDown={stop}
                onClick={addField}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-sm transition-colors"
              >
                <Plus size={14} />
                Add Field
              </button>

              {/* Auto fill hint */}
              <button
                onMouseDown={stop}
                onClick={() => {
                  // Fill with smart placeholder suggestions
                  setTestFields((prev) =>
                    prev.map((f) => ({
                      ...f,
                      value: f.value || (
                        f.key === "email"   ? "test@example.com"  :
                        f.key === "name"    ? "Test User"          :
                        f.key === "phone"   ? "+91 98765 43210"    :
                        f.key === "company" ? "Test Company"       :
                        f.key === "message" ? "Hello from NexaFlow":
                        "test value"
                      ),
                    }))
                  )
                }}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-xl text-sm transition-colors"
              >
                <Sparkles size={14} />
                Fill Sample
              </button>

              <button
                onMouseDown={stop}
                onClick={executeRun}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                <Play size={15} />
                Run Workflow
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}