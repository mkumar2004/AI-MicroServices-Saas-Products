import { Router } from "express"
import aiChatRoutes from "./sub/ai-chat"

const router = Router()
router.use("/chat", aiChatRoutes)

export default router
