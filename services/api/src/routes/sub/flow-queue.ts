
import { Router, Response }  from "express"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"
import {
  getQueueStats,
  getRecentJobs,
  workflowQueue,
  addWorkflowJob,
  retryJob,
  deleteJob,
  clearCompleted,
} from "../../flow/queue"

const router = Router()

// ─── STATS ─────────────────────────────────
router.get("/stats", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const stats = await getQueueStats()
    res.json({ success: true, data: stats })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── JOBS ──────────────────────────────────
router.get("/jobs", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const jobs = await getRecentJobs(20)
    res.json({ success: true, data: jobs })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── RETRY ─────────────────────────────────
router.post("/jobs/:id/retry", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await retryJob(req.params.id)
    res.json({ success: true, message: "Job retrying" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE ────────────────────────────────
router.delete("/jobs/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    deleteJob(req.params.id)
    res.json({ success: true, message: "Job removed" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CLEAR COMPLETED ───────────────────────
router.delete("/jobs/completed/all", verifyToken, async (_req, res: Response) => {
  try {
    clearCompleted()
    res.json({ success: true, message: "Cleared completed jobs" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── SCHEDULE ──────────────────────────────
router.post("/schedule", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { workflowId, triggerData, delay, cron } = req.body
    const token = req.headers.authorization?.split("Bearer ")[1] || ""

    const job = await addWorkflowJob(
      workflowId,
      { ...triggerData, orgId: req.user!.orgId },
      token,
      {
        delay: delay ? Number(delay) : undefined,
        cron:  cron  ? String(cron)  : undefined,
      }
    )

    res.json({
      success: true,
      data:    { jobId: job.id },
      message: delay
        ? `Scheduled in ${delay}ms`
        : cron
        ? `Repeating: ${cron}`
        : "Queued",
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router