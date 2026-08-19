import { Router } from "express"
import overviewRoutes from "./sub/analytics-overview"
import salesRoutes from "./sub/analytics-sales"

const router = Router()
router.use("/overview", overviewRoutes)
router.use("/sales", salesRoutes)

export default router
