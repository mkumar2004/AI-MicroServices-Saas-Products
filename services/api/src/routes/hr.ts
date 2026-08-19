import { Router } from "express"
import employeeRoutes from "./sub/hr-employee"
import leaveRoutes from "./sub/hr-leave"
import attendanceRoutes from "./sub/hr-attendance"
import payrollRoutes from "./sub/hr-payroll"

const router = Router()
router.use("/employees", employeeRoutes)
router.use("/leaves", leaveRoutes)
router.use("/attendance", attendanceRoutes)
router.use("/payroll", payrollRoutes)

export default router
