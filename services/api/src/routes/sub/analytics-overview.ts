import { Router, Response } from "express"
import { adminDb, firebaseHasCreds } from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── OVERVIEW ──────────────────────────────
// GET /api/analytics/overview
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  // Return mock data immediately when Firebase creds are not configured
  if (!firebaseHasCreds) {
    return res.json({
      success: true,
      data: {
        summary: {
          totalRevenue: 0, totalExpenses: 0, netProfit: 0,
          totalOrderValue: 0, wonDeals: 0, totalProducts: 0,
          totalOrders: 0, totalContacts: 0, totalDeals: 0,
          openTickets: 0, totalEmployees: 0, totalInvoices: 0,
        },
        charts: {
          monthlyRevenue: [], orderStatus: { pending: 0, confirmed: 0, delivered: 0, cancelled: 0 },
          dealStages: { lead: 0, qualified: 0, proposal: 0, negotiation: 0, won: 0, lost: 0 },
          ticketStatus: { open: 0, in_progress: 0, resolved: 0 },
          expenseByCategory: [],
        },
      },
    })
  }

  try {
    const orgId = req.user!.orgId

    // Fetch all collections in parallel
    const [
      productsSnap,
      ordersSnap,
      contactsSnap,
      dealsSnap,
      ticketsSnap,
      invoicesSnap,
      expensesSnap,
      employeesSnap,
    ] = await Promise.all([
      adminDb.collection("products") .where("orgId", "==", orgId).get(),
      adminDb.collection("orders")   .where("orgId", "==", orgId).get(),
      adminDb.collection("contacts") .where("orgId", "==", orgId).get(),
      adminDb.collection("deals")    .where("orgId", "==", orgId).get(),
      adminDb.collection("tickets")  .where("orgId", "==", orgId).get(),
      adminDb.collection("invoices") .where("orgId", "==", orgId).get(),
      adminDb.collection("expenses") .where("orgId", "==", orgId).get(),
      adminDb.collection("employees").where("orgId", "==", orgId).get(),
    ])

    const orders   = ordersSnap.docs.map((d)   => d.data())
    const invoices = invoicesSnap.docs.map((d)  => d.data())
    const expenses = expensesSnap.docs.map((d)  => d.data())
    const deals    = dealsSnap.docs.map((d)     => d.data())
    const tickets  = ticketsSnap.docs.map((d)   => d.data())

    // Calculate metrics
    const totalRevenue   = invoices
      .filter((i) => i.status === "paid")
      .reduce((s, i) => s + (i.total || 0), 0)

    const totalExpenses  = expenses
      .reduce((s, e) => s + (e.amount || 0), 0)

    const totalOrderValue = orders
      .reduce((s, o) => s + (o.total || 0), 0)

    const wonDeals = deals
      .filter((d) => d.stage === "won")
      .reduce((s, d) => s + (d.value || 0), 0)

    const openTickets = tickets
      .filter((t) => t.status === "open").length

    // Monthly revenue (last 6 months)
    const monthlyRevenue = getMonthlyData(invoices, "total", 6)

    // Order status breakdown
    const orderStatus = {
      pending:   orders.filter((o) => o.status === "pending").length,
      confirmed: orders.filter((o) => o.status === "confirmed").length,
      delivered: orders.filter((o) => o.status === "delivered").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
    }

    // Deal stages
    const dealStages = {
      lead:        deals.filter((d) => d.stage === "lead").length,
      qualified:   deals.filter((d) => d.stage === "qualified").length,
      proposal:    deals.filter((d) => d.stage === "proposal").length,
      negotiation: deals.filter((d) => d.stage === "negotiation").length,
      won:         deals.filter((d) => d.stage === "won").length,
      lost:        deals.filter((d) => d.stage === "lost").length,
    }

    // Ticket status
    const ticketStatus = {
      open:        tickets.filter((t) => t.status === "open").length,
      in_progress: tickets.filter((t) => t.status === "in_progress").length,
      resolved:    tickets.filter((t) => t.status === "resolved").length,
    }

    // Expense by category
    const expenseByCategory = getExpenseByCategory(expenses)

    res.json({
      success: true,
      data: {
        summary: {
          totalRevenue,
          totalExpenses,
          netProfit:      totalRevenue - totalExpenses,
          totalOrderValue,
          wonDeals,
          totalProducts:  productsSnap.size,
          totalOrders:    ordersSnap.size,
          totalContacts:  contactsSnap.size,
          totalDeals:     dealsSnap.size,
          openTickets,
          totalEmployees: employeesSnap.size,
          totalInvoices:  invoicesSnap.size,
        },
        charts: {
          monthlyRevenue,
          orderStatus,
          dealStages,
          ticketStatus,
          expenseByCategory,
        },
      },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── HELPERS ───────────────────────────────
const getMonthlyData = (
  items:  any[],
  field:  string,
  months: number
) => {
  const result = []
  const now    = new Date()

  for (let i = months - 1; i >= 0; i--) {
    const date  = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const month = date.toLocaleString("default", { month: "short" })
    const year  = date.getFullYear()

    const total = items
      .filter((item) => {
        const itemDate = new Date(item.createdAt)
        return (
          itemDate.getMonth()    === date.getMonth() &&
          itemDate.getFullYear() === date.getFullYear()
        )
      })
      .reduce((sum, item) => sum + (item[field] || 0), 0)

    result.push({ month: `${month} ${year}`, total })
  }

  return result
}

const getExpenseByCategory = (expenses: any[]) => {
  const categories: Record<string, number> = {}

  expenses.forEach((e) => {
    const cat = e.category || "general"
    categories[cat] = (categories[cat] || 0) + (e.amount || 0)
  })

  return Object.entries(categories).map(([name, value]) => ({
    name,
    value,
  }))
}

export default router