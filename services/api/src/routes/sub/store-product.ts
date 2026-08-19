import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"

const router = Router()

// ─── PUBLIC — Must be BEFORE /:id ──────────
router.get("/public", async (req: any, res: Response) => {
  try {
    const storeSlug = req.query.storeSlug as string
    console.log("🔍 Public products for slug:", storeSlug)

    if (!storeSlug) {
      res.json({ success: true, data: [] })
      return
    }

    const storeSnap = await adminDb
      .collection("stores")
      .where("slug", "==", storeSlug)
      .limit(1)
      .get()

    if (storeSnap.empty) {
      console.log("❌ Store not found:", storeSlug)
      res.json({ success: true, data: [] })
      return
    }

    const storeOrgId = storeSnap.docs[0].data().orgId
    console.log("✅ Store found, orgId:", storeOrgId)

    const snapshot = await adminDb
      .collection("products")
      .where("orgId", "==", storeOrgId)
      .get()

    const products = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    console.log("📦 Products found:", products.length)
    res.json({ success: true, data: products })
  } catch (error: any) {
    console.error("Public products error:", error.message)
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET ALL ───────────────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("products")
      .where("orgId", "==", req.user!.orgId || "default")
      .orderBy("createdAt", "desc")
      .get()

    const products = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ success: true, data: products })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET ONE ───────────────────────────────
router.get("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const doc = await adminDb.collection("products").doc(req.params.id).get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Product not found" })
      return
    }
    res.json({ success: true, data: { id: doc.id, ...doc.data() } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE ────────────────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      name, description, price, comparePrice,
      sku, stock, category, images, status,
      brand, tags, specifications, slug,
      shortDescription, detailedDescription,
      warranty, videoUrl, colors,
    } = req.body

    if (!name || !price) {
      res.status(400).json({ success: false, error: "name and price required" })
      return
    }

    const ref     = adminDb.collection("products").doc()
    const product = {
      id:                 ref.id,
      name,
      description:        description        || "",
      shortDescription:   shortDescription   || "",
      detailedDescription:detailedDescription|| "",
      price:              Number(price),
      comparePrice:       Number(comparePrice) || 0,
      sku:                sku                || "",
      stock:              Number(stock)       || 0,
      category:           category           || "uncategorized",
      brand:              brand              || "",
      tags:               tags               || [],
      colors:             colors             || [],
      specifications:     specifications     || [],
      images:             images             || [],
      slug:               slug               || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      warranty:           warranty           || "",
      videoUrl:           videoUrl           || "",
      status:             status             || "active",
      orgId:              req.user!.orgId    || "default",
      createdBy:          req.user!.uid,
      createdAt:          new Date().toISOString(),
      updatedAt:          new Date().toISOString(),
    }

    await ref.set(product)
    console.log("✅ Product created:", product.name)
    res.status(201).json({ success: true, data: product })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE ────────────────────────────────
router.put("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const ref = adminDb.collection("products").doc(req.params.id)
    const doc = await ref.get()

    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Not found" })
      return
    }

    await ref.update({
      ...req.body,
      updatedAt: new Date().toISOString(),
    })

    res.json({ success: true, message: "Product updated" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE ────────────────────────────────
router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("products").doc(req.params.id).delete()
    res.json({ success: true, message: "Deleted" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router