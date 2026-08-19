import { Router, Request, Response } from "express"
import { adminDb }                   from "../../config/firebase"
import { executeWorkflow }           from "../../flow/engine"

const router = Router()

// ─── RECEIVE WEBHOOK ──────────────────────
// POST /api/flow/webhook/:orgId/:workflowId
router.post("/:orgId/:workflowId", async (req: Request, res: Response) => {
  try {
    const { orgId, workflowId } = req.params

    // Verify workflow belongs to org
    const doc = await adminDb
      .collection("workflows")
      .doc(workflowId)
      .get()

    if (!doc.exists || doc.data()?.orgId !== orgId) {
      res.status(404).json({ success: false, error: "Workflow not found" })
      return
    }

    const workflow = doc.data()!

    // Only run if trigger type is webhook
    if (workflow.trigger?.type !== "webhook") {
      res.status(400).json({
        success: false,
        error:   "Workflow trigger is not webhook",
      })
      return
    }

    // Execute async
    executeWorkflow(workflowId, {
      ...req.body,
      triggeredBy: "webhook",
      triggeredAt: new Date().toISOString(),
    })

    res.json({ success: true, message: "Webhook received" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router