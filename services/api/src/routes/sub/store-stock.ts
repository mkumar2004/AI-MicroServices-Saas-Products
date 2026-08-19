import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"
import nodemailer           from "nodemailer"
import dotenv               from "dotenv"

dotenv.config()

const router = Router()

// ─── SMTP Transporter ──────────────────────
const getTransporter = () => nodemailer.createTransport({
  host:   process.env.MAIL_HOST || "smtp.gmail.com",
  port:   Number(process.env.MAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  tls: { rejectUnauthorized: false },
})

// ─── GET ALL STOCK ─────────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId    = req.user!.orgId || "default"
    const snapshot = await adminDb
      .collection("products")
      .where("orgId", "==", orgId)
      .get()

    const products = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    // Sort by stock level
    products.sort((a: any, b: any) => a.stock - b.stock)

    res.json({ success: true, data: products })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET LOW STOCK ─────────────────────────
router.get("/low", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId     = req.user!.orgId || "default"
    const threshold = Number(req.query.threshold) || 10

    const snapshot = await adminDb
      .collection("products")
      .where("orgId",  "==", orgId)
      .where("stock",  "<=", threshold)
      .get()

    const products = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({
      success: true,
      data:    products,
      count:   products.length,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE STOCK ──────────────────────────
router.put("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { stock, reason } = req.body
    const ref = adminDb.collection("products").doc(req.params.id)
    const doc = await ref.get()

    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Product not found" })
      return
    }

    const product     = doc.data()!
    const oldStock    = product.stock || 0
    const newStock    = Number(stock)
    const difference  = newStock - oldStock

    // Update stock
    await ref.update({
      stock:     newStock,
      updatedAt: new Date().toISOString(),
    })

    // Log stock change
    const logRef = adminDb.collection("stock_logs").doc()
    await logRef.set({
      id:          logRef.id,
      productId:   req.params.id,
      productName: product.name,
      orgId:       req.user!.orgId || "default",
      oldStock,
      newStock,
      difference,
      reason:      reason || "Manual update",
      updatedBy:   req.user!.uid,
      updatedAt:   new Date().toISOString(),
    })

    // Send low stock alert if needed
    if (newStock <= 10 && newStock > 0) {
      sendLowStockAlert(product, newStock, req.user!.orgId || "default")
    }

    if (newStock === 0) {
      sendOutOfStockAlert(product, req.user!.orgId || "default")
    }

    res.json({
      success: true,
      message: "Stock updated",
      data: { oldStock, newStock, difference },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── BULK UPDATE STOCK ─────────────────────
router.post("/bulk-update", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { updates } = req.body
    // updates = [{ productId, stock, reason }]

    const batch   = adminDb.batch()
    const results = []

    for (const update of updates) {
      const ref = adminDb.collection("products").doc(update.productId)
      batch.update(ref, {
        stock:     Number(update.stock),
        updatedAt: new Date().toISOString(),
      })
      results.push({
        productId: update.productId,
        newStock:  update.stock,
      })
    }

    await batch.commit()

    res.json({
      success: true,
      message: `Updated ${results.length} products`,
      data:    results,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET STOCK LOGS ────────────────────────
router.get("/logs", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId    = req.user!.orgId || "default"
    const snapshot = await adminDb
      .collection("stock_logs")
      .where("orgId", "==", orgId)
      .orderBy("updatedAt", "desc")
      .limit(50)
      .get()

    const logs = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: logs })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── SEND MONTHLY REPORT ───────────────────
router.post("/report/monthly", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId = req.user!.orgId || "default"
    const email = req.body.email || req.user!.email

    await sendMonthlyReport(orgId, email)

    res.json({
      success: true,
      message: `Monthly report sent to ${email}`,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── SEND TEST ALERT ───────────────────────
router.post("/alert/test", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const email = req.body.email || req.user!.email

    const transporter = getTransporter()
    await transporter.sendMail({
      from:    process.env.MAIL_FROM || process.env.MAIL_USER,
      to:      email,
      subject: "✅ NexaStore Stock Alerts — Test Email",
      html:    getAlertEmailTemplate({
        type:        "test",
        title:       "Stock Alert System Working!",
        message:     "Your NexaStore stock alerts are configured correctly.",
        productName: "Test Product",
        stock:       5,
        color:       "#3b82f6",
      }),
    })

    res.json({ success: true, message: `Test alert sent to ${email}` })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── STOCK STATS ───────────────────────────
router.get("/stats", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const orgId    = req.user!.orgId || "default"
    const snapshot = await adminDb
      .collection("products")
      .where("orgId", "==", orgId)
      .get()

    const products  = snapshot.docs.map((d) => d.data())
    const total     = products.length
    const outOfStock = products.filter((p: any) => p.stock === 0).length
    const lowStock  = products.filter((p: any) => p.stock > 0 && p.stock <= 10).length
    const healthy   = products.filter((p: any) => p.stock > 10).length
    const totalValue = products.reduce((sum: number, p: any) =>
      sum + (p.stock * (p.price || 0)), 0
    )

    res.json({
      success: true,
      data: {
        total,
        outOfStock,
        lowStock,
        healthy,
        totalValue,
        healthScore: total > 0
          ? Math.round((healthy / total) * 100)
          : 100,
      },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ════ EMAIL HELPERS ════════════════════════

// ─── Low stock alert ───────────────────────
const sendLowStockAlert = async (
  product: any,
  stock:   number,
  orgId:   string
) => {
  try {
    const orgDoc = await adminDb.collection("users")
      .where("orgId", "==", orgId)
      .limit(1)
      .get()

    const email = orgDoc.docs[0]?.data()?.email || process.env.MAIL_USER
    if (!email) return

    const transporter = getTransporter()
    await transporter.sendMail({
      from:    process.env.MAIL_FROM || process.env.MAIL_USER,
      to:      email,
      subject: `⚠️ Low Stock Alert: ${product.name}`,
      html:    getAlertEmailTemplate({
        type:        "low",
        title:       "Low Stock Warning",
        message:     `Your product "${product.name}" is running low on stock.`,
        productName: product.name,
        stock,
        color:       "#f59e0b",
      }),
    })
    console.log("📧 Low stock alert sent for:", product.name)
  } catch (err: any) {
    console.error("Failed to send low stock alert:", err.message)
  }
}

// ─── Out of stock alert ────────────────────
const sendOutOfStockAlert = async (product: any, orgId: string) => {
  try {
    const orgDoc = await adminDb.collection("users")
      .where("orgId", "==", orgId)
      .limit(1)
      .get()

    const email = orgDoc.docs[0]?.data()?.email || process.env.MAIL_USER
    if (!email) return

    const transporter = getTransporter()
    await transporter.sendMail({
      from:    process.env.MAIL_FROM || process.env.MAIL_USER,
      to:      email,
      subject: `🚨 Out of Stock: ${product.name}`,
      html:    getAlertEmailTemplate({
        type:        "out",
        title:       "Out of Stock!",
        message:     `Your product "${product.name}" is now OUT OF STOCK. Restock immediately to avoid lost sales.`,
        productName: product.name,
        stock:       0,
        color:       "#ef4444",
      }),
    })
    console.log("📧 Out of stock alert sent for:", product.name)
  } catch (err: any) {
    console.error("Failed to send OOS alert:", err.message)
  }
}

// ─── Monthly report ────────────────────────
const sendMonthlyReport = async (orgId: string, email: string) => {
  const snapshot = await adminDb
    .collection("products")
    .where("orgId", "==", orgId)
    .get()

  const products   = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as any[]
  const total      = products.length
  const outOfStock = products.filter((p) => p.stock === 0)
  const lowStock   = products.filter((p) => p.stock > 0 && p.stock <= 10)
  const healthy    = products.filter((p) => p.stock > 10)
  const totalValue = products.reduce((s, p) => s + (p.stock * (p.price || 0)), 0)

  const transporter = getTransporter()
  await transporter.sendMail({
    from:    process.env.MAIL_FROM || process.env.MAIL_USER,
    to:      email,
    subject: `📊 Monthly Stock Report — ${new Date().toLocaleDateString("en", { month: "long", year: "numeric" })}`,
    html:    getMonthlyReportTemplate({
      total,
      outOfStock,
      lowStock,
      healthy,
      totalValue,
      month: new Date().toLocaleDateString("en", { month: "long", year: "numeric" }),
    }),
  })
  console.log("📧 Monthly report sent to:", email)
}

// ─── Alert email template ──────────────────
const getAlertEmailTemplate = ({
  type, title, message, productName, stock, color,
}: any) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f3f4f6; margin: 0; padding: 20px; }
    .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .header { background: ${color}; padding: 32px; text-align: center; }
    .header h1 { color: white; margin: 0; font-size: 24px; }
    .header p { color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px; }
    .body { padding: 32px; }
    .stock-badge { display: inline-block; background: ${color}15; color: ${color}; border: 2px solid ${color}40; border-radius: 50px; padding: 8px 20px; font-size: 28px; font-weight: 800; margin: 16px 0; }
    .product-card { background: #f9fafb; border-radius: 12px; padding: 16px; margin: 20px 0; }
    .product-name { font-size: 18px; font-weight: 700; color: #111827; margin: 0 0 4px; }
    .product-sub { font-size: 14px; color: #6b7280; margin: 0; }
    .cta { display: block; background: ${color}; color: white; text-align: center; padding: 14px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 16px; margin: 24px 0 0; }
    .footer { padding: 20px 32px; border-top: 1px solid #f3f4f6; text-align: center; color: #9ca3af; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${type === "out" ? "🚨" : type === "low" ? "⚠️" : "✅"} ${title}</h1>
      <p>NexaStore Inventory Alert</p>
    </div>
    <div class="body">
      <p style="color:#374151;font-size:15px;line-height:1.6;">${message}</p>
      <div class="product-card">
        <p class="product-name">${productName}</p>
        <p class="product-sub">Current Stock</p>
        <div class="stock-badge">${stock} units</div>
      </div>
      ${type !== "test" ? `<a href="${process.env.FRONTEND_URL}/dashboard/store/stock" class="cta">
        Update Stock Now →
      </a>` : ""}
    </div>
    <div class="footer">
      <p>NexaOS · NexaStore · Automated Stock Monitoring</p>
      <p>${new Date().toLocaleString()}</p>
    </div>
  </div>
</body>
</html>
`

// ─── Monthly report template ───────────────
const getMonthlyReportTemplate = ({
  total, outOfStock, lowStock, healthy, totalValue, month,
}: any) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f3f4f6; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #1e40af, #7c3aed); padding: 40px 32px; text-align: center; }
    .header h1 { color: white; margin: 0; font-size: 28px; }
    .header p { color: rgba(255,255,255,0.8); margin: 8px 0 0; }
    .body { padding: 32px; }
    .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 24px 0; }
    .stat { background: #f9fafb; border-radius: 12px; padding: 20px; text-align: center; }
    .stat-value { font-size: 32px; font-weight: 800; margin: 0; }
    .stat-label { font-size: 13px; color: #6b7280; margin: 4px 0 0; }
    .section-title { font-size: 16px; font-weight: 700; color: #111827; margin: 24px 0 12px; }
    .product-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .badge-red    { background: #fef2f2; color: #ef4444; }
    .badge-yellow { background: #fffbeb; color: #f59e0b; }
    .badge-green  { background: #f0fdf4; color: #22c55e; }
    .footer { padding: 20px 32px; border-top: 1px solid #f3f4f6; text-align: center; color: #9ca3af; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📊 Monthly Stock Report</h1>
      <p>${month}</p>
    </div>
    <div class="body">
      <p style="color:#374151;font-size:15px;">Here is your inventory summary for ${month}.</p>

      <div class="stats">
        <div class="stat">
          <p class="stat-value" style="color:#111827">${total}</p>
          <p class="stat-label">Total Products</p>
        </div>
        <div class="stat">
          <p class="stat-value" style="color:#22c55e">$${totalValue.toLocaleString()}</p>
          <p class="stat-label">Inventory Value</p>
        </div>
        <div class="stat">
          <p class="stat-value" style="color:#22c55e">${healthy.length}</p>
          <p class="stat-label">Healthy Stock</p>
        </div>
        <div class="stat">
          <p class="stat-value" style="color:#ef4444">${outOfStock.length}</p>
          <p class="stat-label">Out of Stock</p>
        </div>
      </div>

      ${outOfStock.length > 0 ? `
        <p class="section-title">🚨 Out of Stock (${outOfStock.length})</p>
        ${outOfStock.slice(0, 5).map((p: any) => `
          <div class="product-row">
            <span style="font-size:14px;color:#111827">${p.name}</span>
            <span class="badge badge-red">0 units</span>
          </div>
        `).join("")}
      ` : ""}

      ${lowStock.length > 0 ? `
        <p class="section-title">⚠️ Low Stock (${lowStock.length})</p>
        ${lowStock.slice(0, 5).map((p: any) => `
          <div class="product-row">
            <span style="font-size:14px;color:#111827">${p.name}</span>
            <span class="badge badge-yellow">${p.stock} units</span>
          </div>
        `).join("")}
      ` : ""}

      <a href="${process.env.FRONTEND_URL}/dashboard/store/stock"
        style="display:block;background:linear-gradient(135deg,#1e40af,#7c3aed);color:white;text-align:center;padding:14px;border-radius:12px;text-decoration:none;font-weight:700;font-size:16px;margin:24px 0 0;">
        Manage Inventory →
      </a>
    </div>
    <div class="footer">
      <p>NexaOS · NexaStore · Monthly Report</p>
      <p>${new Date().toLocaleString()}</p>
    </div>
  </div>
</body>
</html>
`

export default router