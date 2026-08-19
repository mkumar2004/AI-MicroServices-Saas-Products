import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"
import nodemailer           from "nodemailer"
import dotenv               from "dotenv"

dotenv.config()

const router = Router()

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

// ─── CREATE ORDER ──────────────────────────
router.post("/checkout", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      items,
      customer,
      paymentMethod,
      paymentType,
      address,
      subtotal,
      tax,
      shipping,
      total,
      upiId,
      cardLast4,
    } = req.body

    if (!items || items.length === 0) {
      res.status(400).json({ success: false, error: "No items in cart" })
      return
    }

    const ref   = adminDb.collection("orders").doc()
    // const order = {
    //   id:            ref.id,
    //   orderNumber:   `ORD-${Date.now().toString().slice(-8)}`,
    //   orgId:         req.user!.orgId || "default",
    //   createdBy:     req.user!.uid,
    //   items,
    //   customer,
    //   paymentMethod,
    //   paymentType,
    //   address,
    //   subtotal:      Number(subtotal),
    //   tax:           Number(tax),
    //   shipping:      Number(shipping),
    //   total:         Number(total),
    //   upiId:         upiId    || null,
    //   cardLast4:     cardLast4|| null,
    //   status:        "confirmed",
    //   paymentStatus: "paid",
    //   createdAt:     new Date().toISOString(),
    //   updatedAt:     new Date().toISOString(),
    // }
    const order = {
  id:            ref.id,
  orderNumber:   `ORD-${Date.now().toString().slice(-8)}`,
  orgId:         req.user!.orgId || "default",
  createdBy:     req.user!.uid,
  items:         items || [],
  customer:      customer || {},
  paymentMethod: paymentMethod || "card",
  paymentType:   paymentType   || "online",
  address:       address       || {},
  subtotal:      Number(subtotal)  || 0,
  tax:           Number(tax)       || 0,
  shipping:      Number(shipping)  || 0,
  total:         Number(total)     || 0,
  upiId:         upiId     || null,
  cardLast4:     cardLast4 || null,
  status:        "confirmed",
  paymentStatus: "paid",
  createdAt:     new Date().toISOString(),
  updatedAt:     new Date().toISOString(),
}

    await ref.set(order)

    // Update stock for each item
    for (const item of items) {
      if (item.productId) {
        const productRef = adminDb.collection("products").doc(item.productId)
        const productDoc = await productRef.get()
        if (productDoc.exists) {
          const currentStock = productDoc.data()!.stock || 0
          const newStock     = Math.max(0, currentStock - item.quantity)
          await productRef.update({
            stock:     newStock,
            updatedAt: new Date().toISOString(),
          })
        }
      }
    }

    // Send confirmation email
    if (customer?.email) {
      sendOrderConfirmationEmail(order)
    }

    console.log("✅ Order created:", order.orderNumber)
    res.status(201).json({ success: true, data: order })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET ORDERS ────────────────────────────
router.get("/orders", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("orders")
      .where("orgId", "==", req.user!.orgId || "default")
      .orderBy("createdAt", "desc")
      .get()

    const orders = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: orders })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET SINGLE ORDER ──────────────────────
router.get("/orders/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const doc = await adminDb.collection("orders").doc(req.params.id).get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Order not found" })
      return
    }
    res.json({ success: true, data: { id: doc.id, ...doc.data() } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE ORDER STATUS ───────────────────
router.put("/orders/:id/status", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body
    await adminDb.collection("orders").doc(req.params.id).update({
      status,
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true, message: "Order status updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── SIMULATE PAYMENT ──────────────────────
router.post("/simulate", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { amount, method, upiId, cardNumber } = req.body

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Simulate 95% success rate
    const success = Math.random() > 0.05

    if (!success) {
      res.status(400).json({
        success:   false,
        error:     "Payment declined. Please try again.",
        errorCode: "PAYMENT_DECLINED",
      })
      return
    }

    const transactionId = `TXN${Date.now().toString().slice(-10)}`

    res.json({
      success: true,
      data: {
        transactionId,
        amount,
        method,
        status:      "success",
        processedAt: new Date().toISOString(),
        message:     `Payment of $${amount} successful via ${method}`,
      },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── Order confirmation email ──────────────
const sendOrderConfirmationEmail = async (order: any) => {
  try {
    const transporter = getTransporter()
    await transporter.sendMail({
      from:    process.env.MAIL_FROM || process.env.MAIL_USER,
      to:      order.customer.email,
      subject: `✅ Order Confirmed — ${order.orderNumber}`,
      html:    getOrderEmailTemplate(order),
    })
    console.log("📧 Order confirmation sent to:", order.customer.email)
  } catch (err: any) {
    console.error("Failed to send order email:", err.message)
  }
}

// ─── Order email template ──────────────────
const getOrderEmailTemplate = (order: any) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f3f4f6; margin: 0; padding: 20px; }
    .container { max-width: 560px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #1e40af, #7c3aed); padding: 32px; text-align: center; }
    .header h1 { color: white; margin: 0; font-size: 22px; }
    .header p { color: rgba(255,255,255,0.8); margin: 6px 0 0; font-size: 13px; }
    .body { padding: 32px; }
    .order-id { background: #f0fdf4; border: 2px solid #22c55e; border-radius: 12px; padding: 16px; text-align: center; margin-bottom: 24px; }
    .order-id h2 { color: #22c55e; margin: 0; font-size: 20px; }
    .order-id p { color: #6b7280; margin: 4px 0 0; font-size: 13px; }
    .items { border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; margin: 20px 0; }
    .item { display: flex; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid #f3f4f6; }
    .item:last-child { border-bottom: none; }
    .item-name { font-size: 14px; color: #111827; font-weight: 500; }
    .item-qty { font-size: 13px; color: #6b7280; }
    .item-price { font-size: 14px; font-weight: 700; color: #111827; }
    .totals { border-top: 2px solid #f3f4f6; padding-top: 16px; }
    .total-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 14px; color: #6b7280; }
    .total-final { display: flex; justify-content: space-between; padding: 12px 0 0; font-size: 18px; font-weight: 800; color: #111827; border-top: 2px solid #e5e7eb; margin-top: 8px; }
    .address { background: #f9fafb; border-radius: 12px; padding: 16px; margin: 20px 0; font-size: 14px; color: #374151; }
    .footer { padding: 20px 32px; border-top: 1px solid #f3f4f6; text-align: center; color: #9ca3af; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 Order Confirmed!</h1>
      <p>Thank you for your purchase</p>
    </div>
    <div class="body">
      <div class="order-id">
        <h2>${order.orderNumber}</h2>
        <p>Your order has been confirmed and is being processed</p>
      </div>

      <p style="font-size:15px;color:#374151;">Hi <strong>${order.customer?.name || "Customer"}</strong>,</p>
      <p style="font-size:14px;color:#6b7280;line-height:1.6;">
        Your order has been successfully placed. Here's a summary:
      </p>

      <div class="items">
        ${order.items.map((item: any) => `
          <div class="item">
            <div>
              <p class="item-name">${item.name}</p>
              <p class="item-qty">Qty: ${item.quantity}</p>
            </div>
            <p class="item-price">$${(item.price * item.quantity).toFixed(2)}</p>
          </div>
        `).join("")}
      </div>

      <div class="totals">
        <div class="total-row">
          <span>Subtotal</span>
          <span>$${order.subtotal?.toFixed(2)}</span>
        </div>
        <div class="total-row">
          <span>Tax</span>
          <span>$${order.tax?.toFixed(2)}</span>
        </div>
        <div class="total-row">
          <span>Shipping</span>
          <span>${order.shipping === 0 ? "Free" : "$" + order.shipping?.toFixed(2)}</span>
        </div>
        <div class="total-final">
          <span>Total</span>
          <span>$${order.total?.toFixed(2)}</span>
        </div>
      </div>

      ${order.address ? `
        <div class="address">
          <p style="font-weight:700;margin:0 0 8px;color:#111827;">📦 Delivery Address</p>
          <p style="margin:0;">${order.address.line1}</p>
          ${order.address.line2 ? `<p style="margin:0;">${order.address.line2}</p>` : ""}
          <p style="margin:0;">${order.address.city}, ${order.address.state} ${order.address.zip}</p>
          <p style="margin:0;">${order.address.country}</p>
        </div>
      ` : ""}

      <p style="font-size:13px;color:#6b7280;text-align:center;margin-top:20px;">
        Payment via <strong>${order.paymentMethod}</strong> · 
        Transaction confirmed ✅
      </p>
    </div>
    <div class="footer">
      <p>NexaOS · NexaStore</p>
      <p>${new Date().toLocaleString()}</p>
    </div>
  </div>
</body>
</html>
`

export default router