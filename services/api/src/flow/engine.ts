import { adminDb }        from "../config/firebase"
import { executeNode }    from "./executors"
import {
  emitWorkflowStarted,
  emitNodeStatus,
  emitWorkflowFinished,
} from "./socket"

export const executeWorkflow = async (
  workflowId:  string,
  triggerData: any,
  authToken?:  string
) => {
  console.log("🚀 executeWorkflow:", workflowId)

  const logRef = adminDb.collection("workflow_logs").doc()

  try {
    const workflowDoc = await adminDb
      .collection("workflows")
      .doc(workflowId)
      .get()

    if (!workflowDoc.exists) {
      console.log("❌ Workflow not found:", workflowId)
      return
    }

    const workflow = workflowDoc.data()!

    if (!workflow.enabled) {
      console.log("⚠️ Workflow disabled")
      return
    }

    const canvas = workflow.canvas || {}
    const nodes: any[] = canvas.nodes || []
    const edges: any[] = canvas.edges || []

    console.log("📊 Canvas nodes:", nodes.length)
    console.log("🔗 Canvas edges:", edges.length)

    if (nodes.length === 0) {
      console.log("❌ No nodes in canvas")
      await logRef.set({
        id:           logRef.id,
        workflowId,
        workflowName: workflow.name,
        orgId:        workflow.orgId || "default",
        triggerData,
        status:       "failed",
        error:        "No nodes in canvas — please save the workflow first",
        steps:        [],
        startedAt:    new Date().toISOString(),
        completedAt:  new Date().toISOString(),
      })
      return
    }

    // ─── Emit workflow started ─────────────
    const nodeIds = nodes.map((n) => n.id)
    emitWorkflowStarted(workflowId, nodeIds)

    // ─── Start log ────────────────────────
    await logRef.set({
      id:           logRef.id,
      workflowId,
      workflowName: workflow.name,
      orgId:        workflow.orgId || "default",
      triggerData,
      status:       "running",
      steps:        [],
      startedAt:    new Date().toISOString(),
    })

    // ─── Build graph ──────────────────────
    const adjacency: Record<string, string[]>                = {}
    const branchMap: Record<string, Record<string, string>>  = {}

    for (const edge of edges) {
      if (!adjacency[edge.source]) adjacency[edge.source] = []
      adjacency[edge.source].push(edge.target)
      if (edge.sourceHandle) {
        if (!branchMap[edge.source]) branchMap[edge.source] = {}
        branchMap[edge.source][edge.sourceHandle] = edge.target
      }
    }

    // ─── Find trigger ─────────────────────
    const triggerNode = nodes.find((n) => n.type === "trigger")
    if (!triggerNode) {
      emitWorkflowFinished(workflowId, false, "No trigger node found")
      await logRef.update({
        status:      "failed",
        error:       "No trigger node found",
        completedAt: new Date().toISOString(),
      })
      return
    }

    // ─── Init context ─────────────────────
    let context: Record<string, any> = {
      trigger:     triggerData,
      workflow:    { id: workflowId, name: workflow.name },
      now:         new Date().toISOString(),
      today:       new Date().toDateString(),
      tomorrow:    new Date(Date.now() + 86400000).toISOString(),
      ...triggerData,
    }

    const stepResults: any[] = []
    let   success  = true
    let   errorMsg = ""

    // ─── BFS traversal ────────────────────
    const queue:   string[]    = [triggerNode.id]
    const visited: Set<string> = new Set()

    while (queue.length > 0) {
      const currentId = queue.shift()!
      if (visited.has(currentId)) continue
      visited.add(currentId)

      const currentNode = nodes.find((n) => n.id === currentId)
      if (!currentNode) continue

      const nodeData = currentNode.data as any

      console.log(`\n▶️ Node: ${currentId} | ${currentNode.type} | ${nodeData.nodeType}`)

      // ─── Skip trigger node ───────────────
      if (currentNode.type === "trigger") {
        emitNodeStatus(workflowId, currentId, "skipped", {
          label: nodeData.label,
        })
        const nextIds = adjacency[currentId] || []
        queue.push(...nextIds)
        continue
      }

      // ─── Emit running ────────────────────
      emitNodeStatus(workflowId, currentId, "running", {
        label: nodeData.label,
      })

      const stepEntry = {
        nodeId:    currentId,
        nodeType:  nodeData.nodeType,
        label:     nodeData.label,
        status:    "running",
        startedAt: new Date().toISOString(),
      }
      stepResults.push(stepEntry)
      const stepIndex = stepResults.length - 1

      await logRef.update({ steps: stepResults })

      try {
        const { result, branch } = await executeNode(
          nodeData,
          context,
          authToken
        )

        // Merge result into context
        context = { ...context, ...result }

        stepResults[stepIndex] = {
          ...stepResults[stepIndex],
          status:      "success",
          result,
          completedAt: new Date().toISOString(),
        }

        await logRef.update({ steps: stepResults })

        // ─── Emit success ─────────────────
        emitNodeStatus(workflowId, currentId, "success", {
          result,
          label: nodeData.label,
        })

        // Follow edges
        if (branch && branchMap[currentId]) {
          const nextId = branchMap[currentId][branch]
          if (nextId) { queue.push(nextId); continue }
        }

        const nextIds = adjacency[currentId] || []
        queue.push(...nextIds.filter((id) => !visited.has(id)))

      } catch (err: any) {
        console.error(`❌ Node failed:`, err.message)

        errorMsg = `${nodeData.label}: ${err.message}`
        success  = false

        stepResults[stepIndex] = {
          ...stepResults[stepIndex],
          status:      "failed",
          error:       err.message,
          completedAt: new Date().toISOString(),
        }

        await logRef.update({ steps: stepResults })

        // ─── Emit failure ─────────────────
        emitNodeStatus(workflowId, currentId, "failed", {
          error: err.message,
          label: nodeData.label,
        })

        break
      }
    }

    // ─── Final update ─────────────────────
    await logRef.update({
      status:      success ? "success" : "failed",
      steps:       stepResults,
      error:       errorMsg || null,
      completedAt: new Date().toISOString(),
    })

    await workflowDoc.ref.update({
      runCount:  (workflow.runCount || 0) + 1,
      lastRunAt: new Date().toISOString(),
    })

    // ─── Emit workflow finished ───────────
    emitWorkflowFinished(workflowId, success, errorMsg || undefined)

    console.log(`\n🏁 Workflow "${workflow.name}" → ${success ? "✅ SUCCESS" : "❌ FAILED"}`)

  } catch (error: any) {
    console.error("💥 Engine crash:", error.message)
    emitWorkflowFinished(workflowId, false, error.message)
    try {
      await logRef.update({
        status:      "failed",
        error:       error.message,
        completedAt: new Date().toISOString(),
      })
    } catch {}
  }
}