import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── CREATE STORE ──────────────────────────
router.post("/create", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      storeName,
      category,
      currency,
      theme,
      description,
      logo,
      primaryColor,
    } = req.body

    if (!storeName) {
      res.status(400).json({ success: false, error: "storeName is required" })
      return
    }

    // Generate slug from store name
    const slug = storeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")

    // Check slug is unique
    const existing = await adminDb
      .collection("stores")
      .where("slug", "==", slug)
      .get()

    if (!existing.empty) {
      res.status(400).json({
        success: false,
        error: `Store name "${storeName}" is taken. Try a different name.`,
      })
      return
    }

    const ref   = adminDb.collection("stores").doc()
    const store = {
      id:           ref.id,
      storeName,
      slug,
      category:     category    || "general",
      currency:     currency    || "USD",
      theme:        theme       || "dark",
      description:  description || "",
      logo:         logo        || "",
      primaryColor: primaryColor|| "#3b82f6",
      status:       "active",
      orgId:        req.user!.orgId || "default",
      createdBy:    req.user!.uid,
      createdAt:    new Date().toISOString(),
      updatedAt:    new Date().toISOString(),
      storeUrl:     `${process.env.FRONTEND_URL}/store/${slug}`,
      plan:         "free",
      stats: {
        totalProducts: 0,
        totalOrders:   0,
        totalRevenue:  0,
        totalCustomers:0,
      },
    }

    await ref.set(store)

    // Create default categories
    const defaultCategories = [
      { name: "Featured",    slug: "featured"    },
      { name: "New Arrivals",slug: "new-arrivals"},
      { name: "Sale",        slug: "sale"        },
    ]

    for (const cat of defaultCategories) {
      const catRef = adminDb.collection("store_categories").doc()
      await catRef.set({
        id:        catRef.id,
        storeId:   ref.id,
        orgId:     req.user!.orgId || "default",
        name:      cat.name,
        slug:      cat.slug,
        createdAt: new Date().toISOString(),
      })
    }

    console.log("✅ Store created:", store.storeName, "→", store.storeUrl)
    res.status(201).json({ success: true, data: store })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET MY STORES ─────────────────────────
router.get("/my-stores", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("stores")
      .where("orgId", "==", req.user!.orgId || "default")
      .orderBy("createdAt", "desc")
      .get()

    const stores = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: stores })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET SINGLE STORE ──────────────────────
router.get("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const doc = await adminDb.collection("stores").doc(req.params.id).get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Store not found" })
      return
    }
    res.json({ success: true, data: { id: doc.id, ...doc.data() } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE STORE ──────────────────────────
router.put("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const ref = adminDb.collection("stores").doc(req.params.id)
    await ref.update({
      ...req.body,
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true, message: "Store updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET STORE CATEGORIES ──────────────────
router.get("/:id/categories", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("store_categories")
      .where("storeId", "==", req.params.id)
      .get()

    const categories = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: categories })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── ADD CATEGORY ──────────────────────────
router.post("/:id/categories", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { name } = req.body
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-")

    const ref = adminDb.collection("store_categories").doc()
    await ref.set({
      id:        ref.id,
      storeId:   req.params.id,
      orgId:     req.user!.orgId || "default",
      name,
      slug,
      createdAt: new Date().toISOString(),
    })

    res.status(201).json({ success: true, data: { id: ref.id, name, slug } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CHECK SLUG AVAILABILITY ───────────────
router.get("/check-slug/:slug", async (req, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("stores")
      .where("slug", "==", req.params.slug)
      .get()

    res.json({
      success:   true,
      available: snapshot.empty,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

 // ─── PUBLIC — Get store by slug ────────────
// No auth needed — customers can access
router.get("/public/:slug", async (req, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("stores")
      .where("slug",   "==", req.params.slug)
      .where("status", "==", "active")
      .limit(1)
      .get()

    if (snapshot.empty) {
      res.status(404).json({ success: false, error: "Store not found" })
      return
    }

    const doc   = snapshot.docs[0]
    const store = { id: doc.id, ...doc.data() }
    res.json({ success: true, data: store })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router