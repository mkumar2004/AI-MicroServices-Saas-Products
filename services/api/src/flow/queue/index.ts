import { executeWorkflow } from "../engine"
import dotenv              from "dotenv"

dotenv.config()

// ─── Simple In-Memory Job Queue ────────────
// Works without Redis — jobs run directly
// Same API as BullMQ so easy to upgrade later

interface Job {
  id:          string
  workflowId:  string
  triggerData: any
  authToken?:  string
  status:      "waiting" | "active" | "completed" | "failed"
  attempts:    number
  maxAttempts: number
  error?:      string
  progress:    number
  createdAt:   number
  startedAt?:  number
  completedAt?: number
  duration?:   number
}

// In-memory storage
const jobs: Map<string, Job> = new Map()
let isProcessing = false

// ─── Stats ─────────────────────────────────
export const getQueueStats = async () => {
  const allJobs    = Array.from(jobs.values())
  return {
    waiting:   allJobs.filter((j) => j.status === "waiting").length,
    active:    allJobs.filter((j) => j.status === "active").length,
    completed: allJobs.filter((j) => j.status === "completed").length,
    failed:    allJobs.filter((j) => j.status === "failed").length,
    delayed:   0,
  }
}

// ─── Recent Jobs ───────────────────────────
export const getRecentJobs = async (limit = 20) => {
  const allJobs = Array.from(jobs.values())
    .sort((a, b) => b.createdAt - a.createdAt)

  return {
    completed: allJobs
      .filter((j) => j.status === "completed")
      .slice(0, limit)
      .map((j) => ({
        id:          j.id,
        workflowId:  j.workflowId,
        status:      j.status,
        duration:    j.duration || 0,
        completedAt: j.completedAt,
        progress:    j.progress,
      })),
    failed: allJobs
      .filter((j) => j.status === "failed")
      .slice(0, limit)
      .map((j) => ({
        id:         j.id,
        workflowId: j.workflowId,
        status:     j.status,
        error:      j.error,
        attempts:   j.attempts,
        failedAt:   j.completedAt,
        progress:   j.progress,
      })),
    active: allJobs
      .filter((j) => j.status === "active")
      .map((j) => ({
        id:         j.id,
        workflowId: j.workflowId,
        status:     j.status,
        progress:   j.progress,
        startedAt:  j.startedAt,
      })),
    waiting: allJobs
      .filter((j) => j.status === "waiting")
      .map((j) => ({
        id:         j.id,
        workflowId: j.workflowId,
        status:     j.status,
      })),
  }
}

// ─── Get single job ────────────────────────
export const getJob = (jobId: string) => {
  return jobs.get(jobId) || null
}

// ─── Retry failed job ──────────────────────
export const retryJob = async (jobId: string) => {
  const job = jobs.get(jobId)
  if (!job) throw new Error("Job not found")
  job.status   = "waiting"
  job.attempts = 0
  job.error    = undefined
  jobs.set(jobId, job)
  processNext()
  return job
}

// ─── Delete job ────────────────────────────
export const deleteJob = (jobId: string) => {
  jobs.delete(jobId)
}

// ─── Clear completed ───────────────────────
export const clearCompleted = () => {
  for (const [id, job] of jobs.entries()) {
    if (job.status === "completed") jobs.delete(id)
  }
}

// ─── Add job ───────────────────────────────
export const addWorkflowJob = async (
  workflowId:  string,
  triggerData: any,
  authToken?:  string,
  options?: {
    delay?:    number
    priority?: number
    cron?:     string
  }
) => {
  const jobId = `${workflowId}-${Date.now()}`

  const job: Job = {
    id:          jobId,
    workflowId,
    triggerData,
    authToken,
    status:      "waiting",
    attempts:    0,
    maxAttempts: 3,
    progress:    0,
    createdAt:   Date.now(),
  }

  jobs.set(jobId, job)
  console.log(`📋 Job queued: ${jobId}`)

  // Handle delay
  if (options?.delay) {
    setTimeout(() => processNext(), options.delay)
  } else {
    // Process immediately async
    setImmediate(() => processNext())
  }

  // Keep only last 200 jobs in memory
  if (jobs.size > 200) {
    const oldest = Array.from(jobs.entries())
      .filter(([_, j]) => j.status === "completed")
      .sort((a, b) => a[1].createdAt - b[1].createdAt)
      .slice(0, 50)
    oldest.forEach(([id]) => jobs.delete(id))
  }

  return { id: jobId }
}

// ─── Process next waiting job ──────────────
const processNext = async () => {
  if (isProcessing) return

  const nextJob = Array.from(jobs.values())
    .find((j) => j.status === "waiting")

  if (!nextJob) return

  isProcessing = true
  nextJob.status    = "active"
  nextJob.startedAt = Date.now()
  nextJob.progress  = 10
  jobs.set(nextJob.id, nextJob)

  console.log(`\n🔄 Processing job: ${nextJob.id}`)
  console.log(`   Workflow: ${nextJob.workflowId}`)
  console.log(`   Attempt:  ${nextJob.attempts + 1}/${nextJob.maxAttempts}`)

  try {
    await executeWorkflow(
      nextJob.workflowId,
      nextJob.triggerData,
      nextJob.authToken
    )

    nextJob.status      = "completed"
    nextJob.progress    = 100
    nextJob.completedAt = Date.now()
    nextJob.duration    = nextJob.completedAt - (nextJob.startedAt || nextJob.createdAt)
    jobs.set(nextJob.id, nextJob)

    console.log(`✅ Job completed: ${nextJob.id} in ${nextJob.duration}ms`)
  } catch (err: any) {
    nextJob.attempts++
    console.error(`❌ Job failed: ${nextJob.id} — ${err.message}`)

    if (nextJob.attempts < nextJob.maxAttempts) {
      // Retry with exponential backoff
      const delay = Math.pow(2, nextJob.attempts) * 1000
      console.log(`🔁 Retrying in ${delay}ms (attempt ${nextJob.attempts + 1})`)
      nextJob.status = "waiting"
      jobs.set(nextJob.id, nextJob)
      setTimeout(() => {
        isProcessing = false
        processNext()
      }, delay)
      return
    }

    // Max attempts reached
    nextJob.status      = "failed"
    nextJob.error       = err.message
    nextJob.completedAt = Date.now()
    jobs.set(nextJob.id, nextJob)
    console.error(`💀 Job permanently failed: ${nextJob.id}`)
  }

  isProcessing = false

  // Process next job in queue
  const remaining = Array.from(jobs.values())
    .filter((j) => j.status === "waiting").length

  if (remaining > 0) {
    setImmediate(() => processNext())
  }
}

// ─── Create Worker (no-op for compatibility) 
export const createWorker = () => {
  console.log("👷 In-memory queue worker ready (no Redis needed)")
  return { close: async () => {} }
}

// ─── workflowQueue proxy for routes ────────
export const workflowQueue = () => ({
  getJob:    (id: string) => Promise.resolve(jobs.get(id) ? {
    ...jobs.get(id),
    retry:  () => retryJob(id),
    remove: () => { deleteJob(id); return Promise.resolve() },
  } : null),
  clean:     () => { clearCompleted(); return Promise.resolve([]) },
  getWaitingCount:   () => Promise.resolve(Array.from(jobs.values()).filter(j => j.status === "waiting").length),
  getActiveCount:    () => Promise.resolve(Array.from(jobs.values()).filter(j => j.status === "active").length),
  getCompletedCount: () => Promise.resolve(Array.from(jobs.values()).filter(j => j.status === "completed").length),
  getFailedCount:    () => Promise.resolve(Array.from(jobs.values()).filter(j => j.status === "failed").length),
  getDelayedCount:   () => Promise.resolve(0),
})