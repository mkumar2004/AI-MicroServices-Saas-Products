import { Router } from "express"
import invoiceRoutes from "./sub/books-invoice"
import expenseRoutes from "./sub/books-expense"
import summaryRoutes from "./sub/books-summary"

const router = Router()
router.use("/invoices", invoiceRoutes)
router.use("/expenses", expenseRoutes)
router.use("/summary", summaryRoutes)

export default router
