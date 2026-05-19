// import { Handle, Position, NodeProps } from "@xyflow/react"
// import { Brain, Sparkles, MessageSquare, Tag, FileText, Languages } from "lucide-react"

// const aiIcons: Record<string, any> = {
//   ai_text:      Sparkles,
//   ai_classify:  Tag,
//   ai_extract:   Brain,
//   ai_summarize: FileText,
//   ai_translate: Languages,
//   ai_sentiment: MessageSquare,
//   default:      Brain,
// }

// const modelColors: Record<string, string> = {
//   groq:   "text-orange-400 bg-orange-500/20",
//   gemini: "text-blue-400 bg-blue-500/20",
//   mistral:"text-purple-400 bg-purple-500/20",
//   default:"text-violet-400 bg-violet-500/20",
// }

// export default function AINode({ data, selected }: NodeProps) {
//   const nodeType  = data.nodeType as string || "default"
//   const model     = (data.model as string || "").toLowerCase()
//   const Icon      = aiIcons[nodeType] || aiIcons.default
//   const modelKey  = model.includes("gemini") ? "gemini"
//                   : model.includes("mistral") ? "mistral"
//                   : model.includes("groq") || model.includes("llama") ? "groq"
//                   : "default"
//   const iconColor = modelColors[modelKey] || modelColors.default

//   return (
//     <div className={`
//       min-w-48 bg-gray-900 border-2 rounded-2xl p-4 cursor-pointer
//       transition-all shadow-lg
//       ${selected
//         ? "border-violet-500 shadow-violet-500/20"
//         : "border-violet-500/40 hover:border-violet-500/80"
//       }
//     `}>
//       <Handle
//         type="target"
//         position={Position.Top}
//         className="!w-3 !h-3 !bg-violet-500 !border-2 !border-gray-900"
//       />

//       <div className="flex items-center gap-3">
//         <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconColor}`}>
//           <Icon size={16} />
//         </div>
//         <div>
//           <p className="text-xs font-bold text-violet-400 uppercase tracking-wider">
//             AI · {data.model as string || "Llama 3.3"}
//           </p>
//           <p className="text-sm font-semibold text-white mt-0.5">
//             {data.label as string}
//           </p>
//         </div>
//       </div>

//       {data.prompt && (
//         <p className="text-xs text-gray-500 mt-2 pl-11 truncate max-w-40">
//           {data.prompt as string}
//         </p>
//       )}

//       {data.status && (
//         <div className={`
//           mt-2 ml-11 text-xs px-2 py-0.5 rounded-full inline-block font-medium
//           ${data.status === "success" ? "bg-green-500/10 text-green-400"
//           : data.status === "error"   ? "bg-red-500/10 text-red-400"
//           : data.status === "running" ? "bg-violet-500/10 text-violet-400"
//           : "bg-gray-800 text-gray-500"}
//         `}>
//           {data.status as string}
//         </div>
//       )}

//       <Handle
//         type="source"
//         position={Position.Bottom}
//         className="!w-3 !h-3 !bg-violet-500 !border-2 !border-gray-900"
//       />
//     </div>
//   )
// }
import { Handle, Position } from "@xyflow/react"
import type { NodeProps }   from "@xyflow/react"
import {
  Brain, Sparkles, MessageSquare,
  Tag, FileText, Languages,
} from "lucide-react"

interface AINodeData {
  label?:     string
  nodeType?:  string
  model?:     string
  prompt?:    string
  status?:    string
  [key: string]: unknown
}

const aiIcons: Record<string, any> = {
  ai_text:      Sparkles,
  ai_classify:  Tag,
  ai_extract:   Brain,
  ai_summarize: FileText,
  ai_translate: Languages,
  ai_sentiment: MessageSquare,
  default:      Brain,
}

const modelColors: Record<string, string> = {
  groq:    "text-orange-400 bg-orange-500/20",
  gemini:  "text-blue-400 bg-blue-500/20",
  mistral: "text-purple-400 bg-purple-500/20",
  default: "text-violet-400 bg-violet-500/20",
}

export default function AINode({ data, selected }: NodeProps) {
  const d        = data as AINodeData
  const nodeType = d.nodeType || "default"
  const model    = (d.model || "").toLowerCase()
  const Icon     = aiIcons[nodeType] || aiIcons.default

  const modelKey =
    model.includes("gemini")  ? "gemini"
    : model.includes("mistral") ? "mistral"
    : model.includes("llama") || model.includes("groq") ? "groq"
    : "default"

  const iconColor = modelColors[modelKey] || modelColors.default

  return (
    <div className={`
      min-w-48 bg-gray-900 border-2 rounded-2xl p-4 cursor-pointer
      transition-all shadow-lg
      ${selected
        ? "border-violet-500 shadow-violet-500/20"
        : "border-violet-500/40 hover:border-violet-500/80"
      }
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-violet-500 !border-2 !border-gray-900"
      />

      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconColor}`}>
          <Icon size={16} />
        </div>
        <div>
          <p className="text-xs font-bold text-violet-400 uppercase tracking-wider">
            AI · {d.model || "Llama 3.3"}
          </p>
          <p className="text-sm font-semibold text-white mt-0.5">
            {d.label || ""}
          </p>
        </div>
      </div>

      {d.prompt && (
        <p className="text-xs text-gray-500 mt-2 pl-11 truncate max-w-40">
          {d.prompt}
        </p>
      )}

      {d.status && (
        <div className={`
          mt-2 ml-11 text-xs px-2 py-0.5 rounded-full inline-block font-medium
          ${d.status === "success" ? "bg-green-500/10 text-green-400"
          : d.status === "error"   ? "bg-red-500/10 text-red-400"
          : d.status === "running" ? "bg-violet-500/10 text-violet-400"
          : "bg-gray-800 text-gray-500"}
        `}>
          {d.status}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-violet-500 !border-2 !border-gray-900"
      />
    </div>
  )
}