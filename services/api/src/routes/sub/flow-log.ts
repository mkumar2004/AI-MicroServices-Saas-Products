import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── GET ALL LOGS ──────────────────────────
// router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     const workflowId = req.query.workflowId as string
//     let   query: any = adminDb
//       .collection("workflow_logs")
//       .where("orgId", "==", req.user!.orgId)

//     if (workflowId) {
//       query = query.where("workflowId", "==", workflowId)
//     }

//     const snapshot = await query
//       .orderBy("startedAt", "desc")
//       .limit(100)
//       .get()

//     const logs = snapshot.docs.map((doc: any) => ({
//       id: doc.id,
//       ...doc.data(),
//     }))

//     res.json({ success: true, data: logs })
//   } catch (error: any) {
//     res.status(500).json({ success: false, error: error.message })
//   }
// })
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId      = req.user!.orgId
    const workflowId = req.query.workflowId as string

    let query: any = adminDb.collection("workflow_logs")

    // Only filter by orgId if it exists
    if (orgId) {
      query = query.where("orgId", "==", orgId)
    }

    if (workflowId) {
      query = query.where("workflowId", "==", workflowId)
    }

    const snapshot = await query
      .orderBy("startedAt", "desc")
      .limit(50)
      .get()

    const logs = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }))

    console.log(`📊 Found ${logs.length} logs`)
    res.json({ success: true, data: logs })
  } catch (error: any) {
    console.error("Logs error:", error.message)
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router