import { Router } from "express"
import productRoutes from "./sub/store-product"
import orderRoutes from "./sub/store-order"
import storeBuilderRoutes from "./sub/store-builder"
import stockRoutes from "./sub/store-stock"
import paymentRoutes from "./sub/store-payment"

const router = Router()
router.use("/products", productRoutes)
router.use("/orders", orderRoutes)
router.use("/builder", storeBuilderRoutes)
router.use("/stock", stockRoutes)
router.use("/payment", paymentRoutes)

export default router
