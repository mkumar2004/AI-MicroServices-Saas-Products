import { Router } from "express"
import ticketRoutes from "./sub/desk-ticket"
import chatRoutes from "./sub/desk-chat"

const router = Router()
router.use("/tickets", ticketRoutes)
router.use("/chat", chatRoutes)

export default router
