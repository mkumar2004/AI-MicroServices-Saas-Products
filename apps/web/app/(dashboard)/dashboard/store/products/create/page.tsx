"use client"
import { useState, useEffect } from "react"
import { useRouter }           from "next/navigation"
import { useAuth }             from "@/context/AuthContext"
import RichTextEditor          from "@/components/store/RichTextEditor"
import ImageUpload             from "@/components/store/ImageUpload"
import ColorPicker             from "@/components/store/ColorPicker"
import {
  ArrowLeft, Sparkles, Plus, Trash2,
  Save, Eye, Loader2, Package,
} from "lucide-react"
import Link  from "next/link"
import toast from "react-hot-toast"

interface Specification {
  key:   string
  value: string
}

export default function CreateProductPage() {
  const router       = useRouter()
  const { getToken } = useAuth()

  const [loading,        setLoading]        = useState(false)
  const [aiLoading,      setAiLoading]      = useState(false)
  const [categories,     setCategories]     = useState<any[]>([])
  const [subcategories,  setSubcategories]  = useState<string[]>([])

  const [form, setForm] = useState({
    name:               "",
    shortDescription:   "",
    detailedDescription:"",
    category:           "",
    subcategory:        "",
    tags:               "",
    warranty:           "",
    slug:               "",
    brand:              "",
    videoUrl:           "",
    regularPrice:       "",
    salePrice:          "",
    stock:              "",
    status:             "active",
    colors:             [] as string[],
    images:             [] as string[],
    thumbnailImage:     "",
    secondaryImage:     "",
    specifications:     [] as Specification[],
  })

  // ─── Load categories ───────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken()
        const res   = await fetch(
          "http://localhost:4000/api/store/builder/my-stores",
          { headers: { Authorization: `Bearer ${token}` } }
        )
        const data = await res.json()
        if (data.success && data.data.length > 0) {
          const storeId = data.data[0].id
          const catRes  = await fetch(
            `http://localhost:4000/api/store/builder/${storeId}/categories`,
            { headers: { Authorization: `Bearer ${token}` } }
          )
          const catData = await catRes.json()
          if (catData.success) setCategories(catData.data)
        }
      } catch {}
    }
    load()
  }, [])

  // ─── Auto generate slug ────────────────────
  useEffect(() => {
    if (form.name) {
      const slug = form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
      setForm((prev) => ({ ...prev, slug }))
    }
  }, [form.name])

  // ─── Update subcategories ──────────────────
  useEffect(() => {
    const subs: Record<string, string[]> = {
      "Electronics":  ["Phones", "Laptops", "Accessories", "Cameras"],
      "Fashion":      ["Men", "Women", "Kids", "Footwear"],
      "Food":         ["Snacks", "Beverages", "Fresh", "Organic"],
      "Beauty":       ["Skincare", "Haircare", "Makeup", "Fragrance"],
      "Home":         ["Furniture", "Decor", "Kitchen", "Garden"],
      "Sports":       ["Equipment", "Clothing", "Footwear", "Nutrition"],
    }
    setSubcategories(subs[form.category] || ["General", "Premium", "Budget", "Featured"])
  }, [form.category])

  const update = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  // ─── Add specification ─────────────────────
  const addSpec = () => {
    setForm((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { key: "", value: "" }],
    }))
  }

  const updateSpec = (i: number, field: "key" | "value", val: string) => {
    const updated = [...form.specifications]
    updated[i]    = { ...updated[i], [field]: val }
    setForm((prev) => ({ ...prev, specifications: updated }))
  }

  const removeSpec = (i: number) => {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, idx) => idx !== i),
    }))
  }

  // ─── AI Generate Description ───────────────
  const generateWithAI = async (field: "short" | "detailed") => {
    if (!form.name) {
      toast.error("Enter product title first")
      return
    }
    setAiLoading(true)
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4000/api/ai/generate", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({
          type:    "product_description",
          context: `Product: ${form.name}. Category: ${form.category}. Brand: ${form.brand || "unknown"}. ${
            field === "short"
              ? "Write a short 1-2 sentence product description under 150 words."
              : "Write a detailed product description with features and benefits. Minimum 100 words."
          }`,
        }),
      })
      const data = await res.json()
      if (data.success) {
        if (field === "short") {
          update("shortDescription", data.data.result)
        } else {
          update("detailedDescription", `<p>${data.data.result}</p>`)
        }
        toast.success("AI generated!")
      }
    } catch {
      toast.error("AI failed")
    } finally {
      setAiLoading(false)
    }
  }

  // ─── Submit ────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.name)        { toast.error("Product title required"); return }
    if (!form.salePrice)   { toast.error("Sale price required");    return }
    if (!form.stock)       { toast.error("Stock required");         return }

    setLoading(true)
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4000/api/store/products", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({
          name:               form.name,
          description:        form.shortDescription,
          detailedDescription:form.detailedDescription,
          category:           form.category,
          subcategory:        form.subcategory,
          tags:               form.tags.split(",").map((t) => t.trim()).filter(Boolean),
          warranty:           form.warranty,
          slug:               form.slug,
          brand:              form.brand,
          videoUrl:           form.videoUrl,
          comparePrice:       form.regularPrice,
          price:              form.salePrice,
          stock:              Number(form.stock),
          status:             form.status,
          colors:             form.colors,
          images:             [
            form.thumbnailImage,
            form.secondaryImage,
            ...form.images,
          ].filter(Boolean),
          specifications:     form.specifications,
        }),
      })

      const data = await res.json()
      if (!data.success) throw new Error(data.error)

      toast.success("Product created! 🎉")
      router.push("/dashboard/store/products")
    } catch (error: any) {
      toast.error(error.message || "Failed to create product")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 pb-12">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/store/products"
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-white">Create Product</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Dashboard → Create Product
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-sm font-medium transition-colors"
          >
            <Eye size={15} />
            Preview
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            {loading
              ? <Loader2 size={15} className="animate-spin" />
              : <Save size={15} />
            }
            {loading ? "Saving..." : "Save Product"}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* ── LEFT COLUMN ─────────────────── */}
          <div className="xl:col-span-2 space-y-6">

            {/* Images */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-4">Product Images</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-2">Main Image *</p>
                  <ImageUpload
                    value={form.thumbnailImage}
                    onChange={(url) => update("thumbnailImage", url)}
                    label="Upload Main Image"
                    size="765 x 850"
                  />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-2">Secondary Image</p>
                  <ImageUpload
                    value={form.secondaryImage}
                    onChange={(url) => update("secondaryImage", url)}
                    label="Upload Secondary"
                    size="765 x 850"
                  />
                </div>
              </div>
            </div>

            {/* Basic Info */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
              <h3 className="font-semibold text-white">Product Details</h3>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Product Title *
                </label>
                <input
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Enter product title"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              {/* Short Description */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-gray-300">
                    Short Description * (Max 150 words)
                  </label>
                  <button
                    type="button"
                    onClick={() => generateWithAI("short")}
                    disabled={aiLoading}
                    className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    {aiLoading
                      ? <Loader2 size={12} className="animate-spin" />
                      : <Sparkles size={12} />
                    }
                    AI Generate
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={form.shortDescription}
                  onChange={(e) => update("shortDescription", e.target.value)}
                  placeholder="Enter product description for quick view"
                  maxLength={800}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                />
                <p className="text-xs text-gray-600 mt-1 text-right">
                  {form.shortDescription.length}/800
                </p>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Tags *
                </label>
                <input
                  value={form.tags}
                  onChange={(e) => update("tags", e.target.value)}
                  placeholder="apple,flagship"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
                <p className="text-xs text-gray-600 mt-1">Separate with commas</p>
              </div>

              {/* Warranty + Slug */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">
                    Warranty *
                  </label>
                  <input
                    value={form.warranty}
                    onChange={(e) => update("warranty", e.target.value)}
                    placeholder="1 Year / No Warranty"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">
                    Slug *
                  </label>
                  <input
                    value={form.slug}
                    onChange={(e) => update("slug", e.target.value)}
                    placeholder="product_slug"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Brand */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Brand
                </label>
                <input
                  value={form.brand}
                  onChange={(e) => update("brand", e.target.value)}
                  placeholder="Apple"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              {/* Colors */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Colors
                </label>
                <ColorPicker
                  value={form.colors}
                  onChange={(colors) => update("colors", colors)}
                />
              </div>

              {/* Custom Specifications */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-300">
                    Custom Specifications
                  </label>
                  <button
                    type="button"
                    onClick={addSpec}
                    className="flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <Plus size={14} />
                    Add Specification
                  </button>
                </div>

                {form.specifications.length === 0 ? (
                  <button
                    type="button"
                    onClick={addSpec}
                    className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <Plus size={14} />
                    Add Specification
                  </button>
                ) : (
                  <div className="space-y-2">
                    {form.specifications.map((spec, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <input
                          value={spec.key}
                          onChange={(e) => updateSpec(i, "key", e.target.value)}
                          placeholder="e.g. Weight"
                          className="flex-1 px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500"
                        />
                        <input
                          value={spec.value}
                          onChange={(e) => updateSpec(i, "value", e.target.value)}
                          placeholder="e.g. 200g"
                          className="flex-1 px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpec(i)}
                          className="p-2 text-gray-600 hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Detailed Description */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">
                  Detailed Description * (Min 100 words)
                </h3>
                <button
                  type="button"
                  onClick={() => generateWithAI("detailed")}
                  disabled={aiLoading}
                  className="flex items-center gap-1.5 text-sm text-violet-400 hover:text-violet-300 disabled:opacity-50 transition-colors"
                >
                  {aiLoading
                    ? <Loader2 size={13} className="animate-spin" />
                    : <Sparkles size={13} />
                  }
                  Generate with AI
                </button>
              </div>
              <RichTextEditor
                value={form.detailedDescription}
                onChange={(val) => update("detailedDescription", val)}
                placeholder="Write a detailed product description here..."
                minHeight="200px"
              />
            </div>

          </div>

          {/* ── RIGHT COLUMN ────────────────── */}
          <div className="space-y-6">

            {/* Category */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-white">Category *</h3>

              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                  {/* Fallback options */}
                  {categories.length === 0 && (
                    <>
                      <option value="Electronics">Electronics</option>
                      <option value="Fashion">Fashion</option>
                      <option value="Food">Food</option>
                      <option value="Beauty">Beauty</option>
                      <option value="Home">Home</option>
                      <option value="Sports">Sports</option>
                      <option value="General">General</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  Subcategory *
                </label>
                <select
                  value={form.subcategory}
                  onChange={(e) => update("subcategory", e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="">Select Subcategory</option>
                  {subcategories.map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Video */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-4">Video URL</h3>
              <input
                value={form.videoUrl}
                onChange={(e) => update("videoUrl", e.target.value)}
                placeholder="https://www.youtube.com/embed/xyz123"
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors text-sm"
              />
              {form.videoUrl && (
                <div className="mt-3 rounded-xl overflow-hidden">
                  <iframe
                    src={form.videoUrl}
                    className="w-full h-36"
                    allowFullScreen
                  />
                </div>
              )}
            </div>

            {/* Pricing */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-white">Pricing</h3>

              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  Regular Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                    $
                  </span>
                  <input
                    type="number"
                    value={form.regularPrice}
                    onChange={(e) => update("regularPrice", e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-7 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  Sale Price *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                    $
                  </span>
                  <input
                    type="number"
                    required
                    value={form.salePrice}
                    onChange={(e) => update("salePrice", e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-7 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                {form.regularPrice && form.salePrice && (
                  <p className="text-xs text-green-400 mt-1">
                    {Math.round(
                      ((Number(form.regularPrice) - Number(form.salePrice)) /
                        Number(form.regularPrice)) * 100
                    )}% discount
                  </p>
                )}
              </div>
            </div>

            {/* Stock */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-white">Stock *</h3>

              <div>
                <input
                  type="number"
                  required
                  value={form.stock}
                  onChange={(e) => update("stock", e.target.value)}
                  placeholder="0"
                  min="0"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => update("status", e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="active">Active — Visible to customers</option>
                  <option value="draft">Draft — Hidden from customers</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              {/* Stock warning */}
              {form.stock && Number(form.stock) < 10 && (
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-xs text-yellow-400">
                  ⚠️ Low stock warning will be sent when below 10 units
                </div>
              )}
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={loading}
              onClick={handleSubmit}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Saving...</>
                : <><Package size={16} /> Save Product</>
              }
            </button>

          </div>
        </div>
      </form>
    </div>
  )
}