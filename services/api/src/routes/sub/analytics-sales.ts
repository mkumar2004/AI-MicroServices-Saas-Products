import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── SALES REPORT ──────────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId = req.user!.orgId

    const [ordersSnap, productsSnap] = await Promise.all([
      adminDb.collection("orders")  .where("orgId", "==", orgId).get(),
      adminDb.collection("products").where("orgId", "==", orgId).get(),
    ])

    const orders   = ordersSnap.docs.map((d)   => d.data())
    const products = productsSnap.docs.map((d)  => d.data())

    // Top products by order count
    const productCounts: Record<string, number> = {}
    orders.forEach((order) => {
      order.items?.forEach((item: any) => {
        productCounts[item.name] =
          (productCounts[item.name] || 0) + item.quantity
      })
    })

    const topProducts = Object.entries(productCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }))

    // Revenue by month
    const monthlyRevenue = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const date  = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const month = date.toLocaleString("default", { month: "short" })

      const revenue = orders
        .filter((o) => {
          const d = new Date(o.createdAt)
          return (
            d.getMonth()    === date.getMonth() &&
            d.getFullYear() === date.getFullYear()
          )
        })
        .reduce((s, o) => s + (o.total || 0), 0)

      monthlyRevenue.push({ month, revenue })
    }

    // Low stock products
    const lowStock = products
      .filter((p) => p.stock < 10)
      .map((p) => ({ name: p.name, stock: p.stock }))

    res.json({
      success: true,
      data: {
        totalOrders:   orders.length,
        totalRevenue:  orders.reduce((s, o) => s + (o.total || 0), 0),
        avgOrderValue: orders.length
          ? orders.reduce((s, o) => s + (o.total || 0), 0) / orders.length
          : 0,
        topProducts,
        monthlyRevenue,
        lowStock,
        ordersByStatus: {
          pending:   orders.filter((o) => o.status === "pending").length,
          confirmed: orders.filter((o) => o.status === "confirmed").length,
          delivered: orders.filter((o) => o.status === "delivered").length,
          cancelled: orders.filter((o) => o.status === "cancelled").length,
        },
      },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router