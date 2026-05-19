// import { Handle, Position, NodeProps } from "@xyflow/react"
// import { GitBranch, RotateCcw, Clock, AlertCircle, Shuffle } from "lucide-react"

// const logicIcons: Record<string, any> = {
//   if_condition: GitBranch,
//   switch:       Shuffle,
//   loop:         RotateCcw,
//   wait:         Clock,
//   error:        AlertCircle,
//   default:      GitBranch,
// }

// export default function LogicNode({ data, selected }: NodeProps) {
//   const nodeType = data.nodeType as string || "default"
//   const Icon     = logicIcons[nodeType] || logicIcons.default

//   return (
//     <div className={`
//       min-w-48 bg-gray-900 border-2 rounded-2xl p-4 cursor-pointer
//       transition-all shadow-lg
//       ${selected
//         ? "border-yellow-500 shadow-yellow-500/20"
//         : "border-yellow-500/40 hover:border-yellow-500/80"
//       }
//     `}>
//       <Handle
//         type="target"
//         position={Position.Top}
//         className="!w-3 !h-3 !bg-yellow-500 !border-2 !border-gray-900"
//       />

//       <div className="flex items-center gap-3">
//         <div className="w-8 h-8 bg-yellow-500/20 rounded-xl flex items-center justify-center shrink-0">
//           <Icon size={16} className="text-yellow-400" />
//         </div>
//         <div>
//           <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
//             Logic
//           </p>
//           <p className="text-sm font-semibold text-white mt-0.5">
//             {data.label as string}
//           </p>
//         </div>
//       </div>

//       {data.condition && (
//         <p className="text-xs text-gray-500 mt-2 pl-11 truncate max-w-40">
//           {data.condition as string}
//         </p>
//       )}

//       {/* True/False handles for IF node */}
//       {nodeType === "if_condition" ? (
//         <>
//           <Handle
//             type="source"
//             position={Position.Bottom}
//             id="true"
//             style={{ left: "30%" }}
//             className="!w-3 !h-3 !bg-green-500 !border-2 !border-gray-900"
//           />
//           <Handle
//             type="source"
//             position={Position.Bottom}
//             id="false"
//             style={{ left: "70%" }}
//             className="!w-3 !h-3 !bg-red-500 !border-2 !border-gray-900"
//           />
//           <div className="flex justify-between mt-3 text-xs">
//             <span className="text-green-400 ml-4">✓ True</span>
//             <span className="text-red-400 mr-4">✗ False</span>
//           </div>
//         </>
//       ) : (
//         <Handle
//           type="source"
//           position={Position.Bottom}
//           className="!w-3 !h-3 !bg-yellow-500 !border-2 !border-gray-900"
//         />
//       )}
//     </div>
//   )
// }
import { Handle, Position } from "@xyflow/react"
import type { NodeProps }   from "@xyflow/react"
import {
  GitBranch, RotateCcw,
  Clock, AlertCircle, Shuffle,
} from "lucide-react"

interface LogicNodeData {
  label?:      string
  nodeType?:   string
  condition?:  string
  leftValue?:  string
  rightValue?: string
  operator?:   string
  [key: string]: unknown
}

const logicIcons: Record<string, any> = {
  if_condition: GitBranch,
  switch:       Shuffle,
  loop:         RotateCcw,
  wait:         Clock,
  error:        AlertCircle,
  default:      GitBranch,
}

export default function LogicNode({ data, selected }: NodeProps) {
  const d        = data as LogicNodeData
  const nodeType = d.nodeType || "default"
  const Icon     = logicIcons[nodeType] || logicIcons.default

  return (
    <div className={`
      min-w-48 bg-gray-900 border-2 rounded-2xl p-4 cursor-pointer
      transition-all shadow-lg
      ${selected
        ? "border-yellow-500 shadow-yellow-500/20"
        : "border-yellow-500/40 hover:border-yellow-500/80"
      }
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-yellow-500 !border-2 !border-gray-900"
      />

      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-yellow-500/20 rounded-xl flex items-center justify-center shrink-0">
          <Icon size={16} className="text-yellow-400" />
        </div>
        <div>
          <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
            Logic
          </p>
          <p className="text-sm font-semibold text-white mt-0.5">
            {d.label || ""}
          </p>
        </div>
      </div>

      {d.condition && (
        <p className="text-xs text-gray-500 mt-2 pl-11 truncate max-w-40">
          {d.condition}
        </p>
      )}

      {nodeType === "if_condition" ? (
        <>
          <Handle
            type="source"
            position={Position.Bottom}
            id="true"
            style={{ left: "30%" }}
            className="!w-3 !h-3 !bg-green-500 !border-2 !border-gray-900"
          />
          <Handle
            type="source"
            position={Position.Bottom}
            id="false"
            style={{ left: "70%" }}
            className="!w-3 !h-3 !bg-red-500 !border-2 !border-gray-900"
          />
          <div className="flex justify-between mt-3 text-xs">
            <span className="text-green-400 ml-4">✓ True</span>
            <span className="text-red-400 mr-4">✗ False</span>
          </div>
        </>
      ) : (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!w-3 !h-3 !bg-yellow-500 !border-2 !border-gray-900"
        />
      )}
    </div>
  )
}