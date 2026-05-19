// 
import { Handle, Position } from "@xyflow/react"
import type { NodeProps }   from "@xyflow/react"
import {
  Mail, FileSpreadsheet, Calendar, Youtube,
  MessageSquare, Phone, Send, Database,
  Globe, FileText, Users, ShoppingCart,
} from "lucide-react"

interface ActionNodeData {
  label?:       string
  description?: string
  nodeType?:    string
  category?:    string
  status?:      string
  [key: string]: unknown
}

const actionIcons: Record<string, any> = {
  gmail_send:      Mail,
  google_sheets:   FileSpreadsheet,
  google_calendar: Calendar,
  youtube_upload:  Youtube,
  slack_post:      MessageSquare,
  sms_send:        Phone,
  telegram_send:   Send,
  http_request:    Globe,
  google_docs:     FileText,
  create_contact:  Users,
  create_order:    ShoppingCart,
  default:         Database,
}

const colorMap: Record<string, string> = {
  gmail_send:      "border-red-500/40 hover:border-red-500",
  google_sheets:   "border-green-500/40 hover:border-green-500",
  google_calendar: "border-blue-500/40 hover:border-blue-500",
  youtube_upload:  "border-red-500/40 hover:border-red-500",
  slack_post:      "border-purple-500/40 hover:border-purple-500",
  default:         "border-cyan-500/40 hover:border-cyan-500",
}

const iconColorMap: Record<string, string> = {
  gmail_send:      "text-red-400 bg-red-500/20",
  google_sheets:   "text-green-400 bg-green-500/20",
  google_calendar: "text-blue-400 bg-blue-500/20",
  youtube_upload:  "text-red-400 bg-red-500/20",
  slack_post:      "text-purple-400 bg-purple-500/20",
  default:         "text-cyan-400 bg-cyan-500/20",
}

export default function ActionNode({ data, selected }: NodeProps) {
  const d           = data as ActionNodeData
  const nodeType    = d.nodeType    || "default"
  const Icon        = actionIcons[nodeType]  || actionIcons.default
  const borderColor = colorMap[nodeType]     || colorMap.default
  const iconColor   = iconColorMap[nodeType] || iconColorMap.default

  return (
    // <div className={`
    //   min-w-48 bg-gray-900 border-2 rounded-2xl p-4 cursor-pointer
    //   transition-all shadow-lg
    //   ${selected ? "shadow-cyan-500/20" : ""}
    //   ${borderColor}
    // `}>
    <div className={`
  min-w-48 bg-gray-900 border-2 rounded-2xl p-4 cursor-pointer
  transition-all shadow-lg
  ${d.status === "running" ? "border-blue-500 shadow-blue-500/30 shadow-lg"
  : d.status === "success" ? "border-green-500/60 shadow-green-500/20"
  : d.status === "failed"  ? "border-red-500/60 shadow-red-500/20"
  : selected               ? "shadow-cyan-500/20"
  : ""}
  ${d.status === "running" || d.status === "success" || d.status === "failed"
    ? ""
    : borderColor
  }
`}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-cyan-500 !border-2 !border-gray-900"
      />

      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconColor}`}>
          <Icon size={16} />
        </div>
        <div>
          <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
            {d.category || "Action"}
          </p>
          <p className="text-sm font-semibold text-white mt-0.5">
            {d.label || ""}
          </p>
        </div>
      </div>

      {d.description && (
        <p className="text-xs text-gray-500 mt-2 pl-11">
          {d.description}
        </p>
      )}

      {/* {d.status && (
        <div className={`
          mt-2 ml-11 text-xs px-2 py-0.5 rounded-full inline-block font-medium
          ${d.status === "success" ? "bg-green-500/10 text-green-400"
          : d.status === "error"   ? "bg-red-500/10 text-red-400"
          : d.status === "running" ? "bg-blue-500/10 text-blue-400"
          : "bg-gray-800 text-gray-500"}
        `}>
          {d.status}
        </div>
      )} */}
      {/* Live Status Indicator */}
{d.status && (
  <div className={`
    mt-2 ml-11 text-xs px-2 py-0.5 rounded-full
    inline-flex items-center gap-1 font-medium
    ${d.status === "success" ? "bg-green-500/10 text-green-400 border border-green-500/20"
    : d.status === "failed"  ? "bg-red-500/10 text-red-400 border border-red-500/20"
    : d.status === "running" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
    : d.status === "skipped" ? "bg-gray-700 text-gray-500"
    : "bg-gray-800 text-gray-500"}
  `}>
    {d.status === "running" && (
      <div className="w-2 h-2 border border-blue-400 border-t-transparent rounded-full animate-spin" />
    )}
    {d.status === "success" && <span>✓</span>}
    {d.status === "failed"  && <span>✗</span>}
    {d.status as string}
  </div>
)}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-cyan-500 !border-2 !border-gray-900"
      />
    </div>
  )
}