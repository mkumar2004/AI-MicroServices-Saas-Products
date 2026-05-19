// import { Handle, Position, NodeProps } from "@xyflow/react"
// import { Zap, Clock, Globe, MousePointer, Mail, ShoppingCart, Ticket } from "lucide-react"

// const triggerIcons: Record<string, any> = {
//   manual:     MousePointer,
//   schedule:   Clock,
//   webhook:    Globe,
//   email:      Mail,
//   new_order:  ShoppingCart,
//   new_ticket: Ticket,
//   default:    Zap,
// }

// export default function TriggerNode({ data, selected }: NodeProps) {
//   const Icon = triggerIcons[data.triggerType as string] || triggerIcons.default

//   return (
//     <div className={`
//       min-w-48 bg-gray-900 border-2 rounded-2xl p-4 cursor-pointer
//       transition-all shadow-lg
//       ${selected
//         ? "border-blue-500 shadow-blue-500/20"
//         : "border-blue-500/40 hover:border-blue-500/80"
//       }
//     `}>
//       <div className="flex items-center gap-3">
//         <div className="w-8 h-8 bg-blue-500/20 rounded-xl flex items-center justify-center shrink-0">
//           <Icon size={16} className="text-blue-400" />
//         </div>
//         <div>
//           <p className="text-xs font-bold text-blue-400 uppercase tracking-wider">
//             Trigger
//           </p>
//           <p className="text-sm font-semibold text-white mt-0.5">
//             {data.label as string}
//           </p>
//         </div>
//       </div>

//       {data.description && (
//         <p className="text-xs text-gray-500 mt-2 pl-11">
//           {data.description as string}
//         </p>
//       )}

//       {/* Output handle only */}
//       <Handle
//         type="source"
//         position={Position.Bottom}
//         className="!w-3 !h-3 !bg-blue-500 !border-2 !border-gray-900"
//       />
//     </div>
//   )
// }
import { Handle, Position } from "@xyflow/react"
import type { NodeProps }   from "@xyflow/react"
import {
  Zap, Clock, Globe, MousePointer,
  Mail, ShoppingCart, Ticket,
} from "lucide-react"

interface TriggerNodeData {
  label?:       string
  description?: string
  triggerType?: string
  cron?:        string
  filter?:      string
  [key: string]: unknown
}

const triggerIcons: Record<string, any> = {
  manual:     MousePointer,
  schedule:   Clock,
  webhook:    Globe,
  email:      Mail,
  new_order:  ShoppingCart,
  new_ticket: Ticket,
  default:    Zap,
}

export default function TriggerNode({ data, selected }: NodeProps) {
  const d    = data as TriggerNodeData
  const Icon = triggerIcons[d.triggerType || "default"] || triggerIcons.default

  return (
    <div className={`
      min-w-48 bg-gray-900 border-2 rounded-2xl p-4 cursor-pointer
      transition-all shadow-lg
      ${selected
        ? "border-blue-500 shadow-blue-500/20"
        : "border-blue-500/40 hover:border-blue-500/80"
      }
    `}>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-500/20 rounded-xl flex items-center justify-center shrink-0">
          <Icon size={16} className="text-blue-400" />
        </div>
        <div>
          <p className="text-xs font-bold text-blue-400 uppercase tracking-wider">
            Trigger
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

      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-blue-500 !border-2 !border-gray-900"
      />
    </div>
  )
}