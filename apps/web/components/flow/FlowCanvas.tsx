// "use client"
// import { useCallback, useRef } from "react"
// import {
//   ReactFlow,
//   Background,
//   Controls,
//   MiniMap,
//   BackgroundVariant,
//   Panel,
// } from "@xyflow/react"
// import "@xyflow/react/dist/style.css"
// import { useFlowStore }  from "./store/flowStore"
// import { nodeTypes }     from "./nodes"
// import FlowConfigPanel   from "./FlowConfigPanel"

// export default function FlowCanvas() {
//   const {
//     nodes,
//     edges,
//     onNodesChange,
//     onEdgesChange,
//     onConnect,
//     addNode,
//     setSelectedNode,
//   } = useFlowStore()

//   const reactFlowWrapper = useRef<HTMLDivElement>(null)

//   // Drop node from sidebar
//   const onDrop = useCallback(
//     (event: React.DragEvent) => {
//       event.preventDefault()

//       const nodeDataStr = event.dataTransfer.getData("application/nexaflow")
//       if (!nodeDataStr) return

//       const nodeData = JSON.parse(nodeDataStr)

//       const rect = reactFlowWrapper.current?.getBoundingClientRect()
//       if (!rect) return

//       const position = {
//         x: event.clientX - rect.left - 96,
//         y: event.clientY - rect.top  - 40,
//       }

//       const newNode = {
//         id:       `node_${Date.now()}`,
//         type:     nodeData.type,
//         position,
//         data: {
//           label:       nodeData.label,
//           description: nodeData.description,
//           nodeType:    nodeData.nodeType,
//           category:    nodeData.category || nodeData.type,
//           model:       nodeData.model || "",
//           status:      "",
//         },
//       }

//       addNode(newNode)
//     },
//     [addNode]
//   )

//   const onDragOver = (event: React.DragEvent) => {
//     event.preventDefault()
//     event.dataTransfer.dropEffect = "move"
//   }

//   return (
//     <div className="flex flex-1 overflow-hidden">
//       <div
//         ref={reactFlowWrapper}
//         className="flex-1"
//         onDrop={onDrop}
//         onDragOver={onDragOver}
//       >
//         <ReactFlow
//   nodes={nodes}
//   edges={edges}
//   onNodesChange={onNodesChange}
//   onEdgesChange={onEdgesChange}
//   onConnect={onConnect}
//   nodeTypes={nodeTypes}
//   onNodeClick={(_, node) => setSelectedNode(node)}
//   onPaneClick={() => setSelectedNode(null)}
//   fitView
//   deleteKeyCode={null}
//   selectionKeyCode={null}
//   multiSelectionKeyCode={null}
//   style={{ background: "#030712" }}
//   defaultEdgeOptions={{
//     animated: true,
//     style: { stroke: "#374151", strokeWidth: 2 },
//   }}
// >
//           <Background
//             variant={BackgroundVariant.Dots}
//             gap={20}
//             size={1}
//             color="#1f2937"
//           />
//           <Controls
//             style={{
//               background: "#111827",
//               border: "1px solid #1f2937",
//               borderRadius: "12px",
//             }}
//           />
//           <MiniMap
//             style={{
//               background: "#111827",
//               border: "1px solid #1f2937",
//               borderRadius: "12px",
//             }}
//             nodeColor={(node) =>
//               node.type === "trigger" ? "#3b82f6"
//               : node.type === "ai"      ? "#8b5cf6"
//               : node.type === "logic"   ? "#eab308"
//               : "#06b6d4"
//             }
//             maskColor="rgba(0,0,0,0.6)"
//           />

//           {/* Empty state hint */}
//           {nodes.length === 0 && (
//             <Panel position="top-center">
//               <div className="bg-gray-900 border border-gray-800 rounded-2xl px-6 py-4 text-center mt-20">
//                 <p className="text-gray-400 text-sm font-medium">
//                   Drag nodes from the left sidebar to start building
//                 </p>
//                 <p className="text-gray-600 text-xs mt-1">
//                   Start with a Trigger node, then add Action or AI nodes
//                 </p>
//               </div>
//             </Panel>
//           )}

//         </ReactFlow>
//       </div>

//       {/* Right config panel */}
//       <FlowConfigPanel />
//     </div>
//   )
// }
"use client"
import { useCallback, useRef } from "react"
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  Panel,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { useFlowStore } from "./store/flowStore"
import { nodeTypes }    from "./nodes"

export default function FlowCanvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setSelectedNode,
  } = useFlowStore()

  const reactFlowWrapper = useRef<HTMLDivElement>(null)

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const nodeDataStr = event.dataTransfer.getData("application/nexaflow")
      if (!nodeDataStr) return
      const nodeData = JSON.parse(nodeDataStr)
      const rect = reactFlowWrapper.current?.getBoundingClientRect()
      if (!rect) return
      const position = {
        x: event.clientX - rect.left - 96,
        y: event.clientY - rect.top  - 40,
      }
      const newNode = {
        id:       `node_${Date.now()}`,
        type:     nodeData.type,
        position,
        data: {
          label:       nodeData.label,
          description: nodeData.description,
          nodeType:    nodeData.nodeType,
          category:    nodeData.category || nodeData.type,
          model:       nodeData.model || "",
          status:      "",
        },
      }
      addNode(newNode)
    },
    [addNode]
  )

  const onDragOver = (event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
  }

  return (
    <div
      ref={reactFlowWrapper}
      className="flex-1 h-full"
      onDrop={onDrop}
      onDragOver={onDragOver}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => setSelectedNode(node)}
        onPaneClick={() => setSelectedNode(null)}
        fitView
        deleteKeyCode={null}
        selectionKeyCode={null}
        multiSelectionKeyCode={null}
        panOnDrag={true}
        style={{ background: "#030712" }}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: "#374151", strokeWidth: 2 },
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#1f2937"
        />
        <Controls
          style={{
            background:   "#111827",
            border:       "1px solid #1f2937",
            borderRadius: "12px",
          }}
        />
        <MiniMap
          style={{
            background:   "#111827",
            border:       "1px solid #1f2937",
            borderRadius: "12px",
          }}
          nodeColor={(node) =>
            node.type === "trigger" ? "#3b82f6"
            : node.type === "ai"    ? "#8b5cf6"
            : node.type === "logic" ? "#eab308"
            : "#06b6d4"
          }
          maskColor="rgba(0,0,0,0.6)"
        />

        {nodes.length === 0 && (
          <Panel position="top-center">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl px-6 py-4 text-center mt-20">
              <p className="text-gray-400 text-sm font-medium">
                Drag nodes from the left sidebar to start building
              </p>
              <p className="text-gray-600 text-xs mt-1">
                Start with a Trigger node, then add Action or AI nodes
              </p>
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  )
}