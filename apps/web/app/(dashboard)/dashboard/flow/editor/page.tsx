"use client"
import { ReactFlowProvider } from "@xyflow/react"
import FlowToolbar     from "@/components/flow/FlowToolbar"
import FlowSidebar     from "@/components/flow/FlowSidebar"
import FlowCanvas      from "@/components/flow/FlowCanvas"
import FlowConfigPanel from "@/components/flow/FlowConfigPanel"

import { useFlowStore }      from "@/components/flow/store/flowStore"
import { useFlowSocket }     from "@/hooks/useFlowSocket"


// ─── Inner component to access store ───────
function FlowEditorInner() {
  const { workflowId } = useFlowStore()

  // Connect socket to watch this workflow
  useFlowSocket(workflowId)

  return (
    <div className="flex flex-col h-screen bg-gray-950 overflow-hidden">
      <FlowToolbar />
      <div className="flex flex-1 overflow-hidden">
        <FlowSidebar />
        <FlowCanvas />
        <FlowConfigPanel />
      </div>
    </div>
  )
}
export default function FlowEditorPage() {
  return (
    <ReactFlowProvider>
      <div className="flex flex-col h-screen bg-gray-950 overflow-hidden">

        {/* Top Toolbar */}
        <FlowToolbar />

        {/* Main Area */}
        <div className="flex flex-1 overflow-hidden">

          {/* Left Sidebar — Node Palette */}
          <FlowSidebar />

          {/* Canvas — React Flow only */}
          <FlowCanvas />

          {/* Right Config Panel — OUTSIDE ReactFlow */}
          <FlowConfigPanel />

        </div>
      </div>
    </ReactFlowProvider>
  )
}