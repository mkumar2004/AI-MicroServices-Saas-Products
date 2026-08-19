import { Router } from "express"
import workflowRoutes from "./sub/flow-workflow"
import logRoutes from "./sub/flow-log"
import webhookRoutes from "./sub/flow-webhook"
import googleRoutes from "./sub/flow-google"
import commsRoutes from "./sub/flow-comms"
import queueRoutes from "./sub/flow-queue"

const router = Router()
router.use("/workflows", workflowRoutes)
router.use("/logs", logRoutes)
router.use("/webhook", webhookRoutes)
router.use("/google", googleRoutes)
router.use("/comms", commsRoutes)
router.use("/queue", queueRoutes)

export default router
