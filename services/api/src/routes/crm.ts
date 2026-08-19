import { Router } from "express"
import contactRoutes from "./sub/crm-contact"
import dealRoutes from "./sub/crm-deal"

const router = Router()
router.use("/contacts", contactRoutes)
router.use("/deals", dealRoutes)

export default router
