// import { create } from "zustand"
// import {
//   Node,
//   Edge,
//   addEdge,
//   applyNodeChanges,
//   applyEdgeChanges,
//   NodeChange,
//   EdgeChange,
//   Connection,
// } from "@xyflow/react"

// interface FlowState {
//   nodes:          Node[]
//   edges:          Edge[]
//   selectedNode:   Node | null
//   workflowName:   string
//   workflowId:     string | null
//   isSaving:       boolean
//   isRunning:      boolean

//   // Actions
//   setNodes:       (nodes: Node[]) => void
//   setEdges:       (edges: Edge[]) => void
//   onNodesChange:  (changes: NodeChange[]) => void
//   onEdgesChange:  (changes: EdgeChange[]) => void
//   onConnect:      (connection: Connection) => void
//   addNode:        (node: Node) => void
//   updateNodeData: (id: string, data: any) => void
//   deleteNode:     (id: string) => void
//   setSelectedNode:(node: Node | null) => void
//   setWorkflowName:(name: string) => void
//   setWorkflowId:  (id: string) => void
//   setIsSaving:    (v: boolean) => void
//   setIsRunning:   (v: boolean) => void
//   resetFlow:      () => void
// }

// export const useFlowStore = create<FlowState>((set, get) => ({
//   nodes:          [],
//   edges:          [],
//   selectedNode:   null,
//   workflowName:   "Untitled Workflow",
//   workflowId:     null,
//   isSaving:       false,
//   isRunning:      false,

//   setNodes:       (nodes) => set({ nodes }),
//   setEdges:       (edges) => set({ edges }),

//   onNodesChange:  (changes) =>
//     set({ nodes: applyNodeChanges(changes, get().nodes) }),

//   onEdgesChange:  (changes) =>
//     set({ edges: applyEdgeChanges(changes, get().edges) }),

//   onConnect:      (connection) =>
//     set({ edges: addEdge({ ...connection, animated: true }, get().edges) }),

//   addNode:        (node) =>
//     set({ nodes: [...get().nodes, node] }),

//   updateNodeData: (id, data) =>
//     set({
//       nodes: get().nodes.map((n) =>
//         n.id === id ? { ...n, data: { ...n.data, ...data } } : n
//       ),
//     }),

//   deleteNode:     (id) =>
//     set({
//       nodes: get().nodes.filter((n) => n.id !== id),
//       edges: get().edges.filter(
//         (e) => e.source !== id && e.target !== id
//       ),
//     }),

//   setSelectedNode: (node) => set({ selectedNode: node }),
//   setWorkflowName: (name) => set({ workflowName: name }),
//   setWorkflowId:   (id)   => set({ workflowId: id }),
//   setIsSaving:     (v)    => set({ isSaving: v }),
//   setIsRunning:    (v)    => set({ isRunning: v }),

//   resetFlow: () =>
//     set({
//       nodes:        [],
//       edges:        [],
//       selectedNode: null,
//       workflowName: "Untitled Workflow",
//       workflowId:   null,
//     }),
// }))
import { create } from "zustand"
import {
  Node,
  Edge,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
  Connection,
} from "@xyflow/react"

interface FlowState {
  nodes:          Node[]
  edges:          Edge[]
  selectedNode:   Node | null
  workflowName:   string
  workflowId:     string | null
  isSaving:       boolean
  isRunning:      boolean

  setNodes:       (nodes: Node[]) => void
  setEdges:       (edges: Edge[]) => void
  onNodesChange:  (changes: NodeChange[]) => void
  onEdgesChange:  (changes: EdgeChange[]) => void
  onConnect:      (connection: Connection) => void
  addNode:        (node: Node) => void
  updateNodeData: (id: string, data: any) => void
  deleteNode:     (id: string) => void
  setSelectedNode:(node: Node | null) => void
  setWorkflowName:(name: string) => void
  setWorkflowId:  (id: string) => void
  setIsSaving:    (v: boolean) => void
  setIsRunning:   (v: boolean) => void
  resetFlow:      () => void
}

export const useFlowStore = create<FlowState>((set, get) => ({
  nodes:          [],
  edges:          [],
  selectedNode:   null,
  workflowName:   "Untitled Workflow",
  workflowId:     null,
  isSaving:       false,
  isRunning:      false,

  setNodes:      (nodes) => set({ nodes }),
  setEdges:      (edges) => set({ edges }),

  onNodesChange: (changes) =>
    set({ nodes: applyNodeChanges(changes, get().nodes) }),

  onEdgesChange: (changes) =>
    set({ edges: applyEdgeChanges(changes, get().edges) }),

  onConnect: (connection) =>
    set({ edges: addEdge({ ...connection, animated: true }, get().edges) }),

  addNode: (node) =>
    set({ nodes: [...get().nodes, node] }),

  // ─── KEY FIX ───────────────────────────────
  // Update node data WITHOUT touching selectedNode
  // so the config panel does not re-render and lose focus
  updateNodeData: (id, newData) => {
    const updatedNodes = get().nodes.map((n) =>
      n.id === id
        ? { ...n, data: { ...n.data, ...newData } }
        : n
    )
    // Only update nodes — NOT selectedNode
    // selectedNode stays as reference so inputs keep focus
    set({ nodes: updatedNodes })
  },

  deleteNode: (id) =>
    set({
      nodes: get().nodes.filter((n) => n.id !== id),
      edges: get().edges.filter(
        (e) => e.source !== id && e.target !== id
      ),
      selectedNode: null,
    }),

  setSelectedNode: (node) => set({ selectedNode: node }),
  setWorkflowName: (name) => set({ workflowName: name }),
  setWorkflowId:   (id)   => set({ workflowId: id }),
  setIsSaving:     (v)    => set({ isSaving: v }),
  setIsRunning:    (v)    => set({ isRunning: v }),

  resetFlow: () =>
    set({
      nodes:        [],
      edges:        [],
      selectedNode: null,
      workflowName: "Untitled Workflow",
      workflowId:   null,
    }),
}))