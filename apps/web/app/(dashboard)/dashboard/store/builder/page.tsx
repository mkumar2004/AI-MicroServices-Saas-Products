"use client"
import { useState, useEffect } from "react"
import { useRouter }           from "next/navigation"
import { useAuth }             from "@/context/AuthContext"
import {
  Store, Palette, Globe, ChevronRight,
  Check, Loader2, Sparkles, AlertCircle,
} from "lucide-react"
import toast from "react-hot-toast"

// ─── Store categories ──────────────────────
const STORE_CATEGORIES = [
  { value: "electronics",  label: "Electronics",       emoji: "💻" },
  { value: "fashion",      label: "Fashion & Apparel",  emoji: "👗" },
  { value: "food",         label: "Food & Beverages",   emoji: "🍕" },
  { value: "beauty",       label: "Beauty & Health",    emoji: "💄" },
  { value: "home",         label: "Home & Living",      emoji: "🏠" },
  { value: "sports",       label: "Sports & Fitness",   emoji: "⚽" },
  { value: "books",        label: "Books & Education",  emoji: "📚" },
  { value: "toys",         label: "Toys & Games",       emoji: "🎮" },
  { value: "automotive",   label: "Automotive",         emoji: "🚗" },
  { value: "jewelry",      label: "Jewelry",            emoji: "💍" },
  { value: "art",          label: "Art & Crafts",       emoji: "🎨" },
  { value: "general",      label: "General Store",      emoji: "🏪" },
]

// ─── Currencies ────────────────────────────
const CURRENCIES = [
  { value: "USD", label: "USD — US Dollar",       symbol: "$"  },
  { value: "INR", label: "INR — Indian Rupee",    symbol: "₹"  },
  { value: "EUR", label: "EUR — Euro",            symbol: "€"  },
  { value: "GBP", label: "GBP — British Pound",   symbol: "£"  },
  { value: "AED", label: "AED — UAE Dirham",      symbol: "د.إ"},
  { value: "SGD", label: "SGD — Singapore Dollar",symbol: "S$" },
]

// ─── Themes ────────────────────────────────
const THEMES = [
  { value: "dark",    label: "Dark",    bg: "#09090b", text: "#fafafa" },
  { value: "light",   label: "Light",   bg: "#ffffff", text: "#09090b" },
  { value: "blue",    label: "Ocean",   bg: "#0f172a", text: "#38bdf8" },
  { value: "green",   label: "Forest",  bg: "#052e16", text: "#4ade80" },
  { value: "purple",  label: "Galaxy",  bg: "#1e0a3c", text: "#c084fc" },
  { value: "minimal", label: "Minimal", bg: "#f8fafc", text: "#1e293b" },
]

// ─── Primary colors ────────────────────────
const PRIMARY_COLORS = [
  "#3b82f6", "#8b5cf6", "#06b6d4",
  "#10b981", "#f59e0b", "#ef4444",
  "#ec4899", "#f97316", "#14b8a6",
]

// ─── Steps ─────────────────────────────────
const STEPS = [
  { id: 1, label: "Store Info",  icon: Store   },
  { id: 2, label: "Category",    icon: Globe   },
  { id: 3, label: "Appearance",  icon: Palette },
  { id: 4, label: "Review",      icon: Check   },
]

export default function StoreBuilderPage() {
  const router       = useRouter()
  const { getToken } = useAuth()

  const [step,     setStep]     = useState(1)
  const [loading,  setLoading]  = useState(false)
  const [checking, setChecking] = useState(false)
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null)
  const [existingStore, setExistingStore] = useState<any>(null)

  const [form, setForm] = useState({
    storeName:    "",
    slug:         "",
    description:  "",
    category:     "",
    currency:     "USD",
    theme:        "dark",
    primaryColor: "#3b82f6",
  })

  // ─── Check if store already exists ────────
  useEffect(() => {
    const checkExisting = async () => {
      try {
        const token = await getToken()
        const res   = await fetch(
          "http://localhost:4002/api/store/builder/my-stores",
          { headers: { Authorization: `Bearer ${token}` } }
        )
        const data = await res.json()
        if (data.success && data.data.length > 0) {
          setExistingStore(data.data[0])
        }
      } catch {}
    }
    checkExisting()
  }, [])

  // ─── Auto generate slug from store name ───
  useEffect(() => {
    if (form.storeName) {
      const slug = form.storeName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
      setForm((prev) => ({ ...prev, slug }))
      checkSlug(slug)
    }
  }, [form.storeName])

  const checkSlug = async (slug: string) => {
    if (!slug || slug.length < 3) return
    setChecking(true)
    try {
      const res  = await fetch(
        `http://localhost:4002/api/store/builder/check-slug/${slug}`
      )
      const data = await res.json()
      setSlugAvailable(data.available)
    } catch {
      setSlugAvailable(null)
    } finally {
      setChecking(false)
    }
  }

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  // ─── Create store ──────────────────────────
  const createStore = async () => {
    setLoading(true)
    try {
      const token = await getToken()
      const res   = await fetch(
        "http://localhost:4002/api/store/builder/create",
        {
          method:  "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      )
      const data = await res.json()
      if (!data.success) throw new Error(data.error)

      toast.success("Store created successfully! 🎉")
      router.push(`/dashboard/store/manage/${data.data.id}`)
    } catch (error: any) {
      toast.error(error.message || "Failed to create store")
    } finally {
      setLoading(false)
    }
  }

  // ─── If store already exists ───────────────
  if (existingStore) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Store size={28} className="text-blue-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">
            You already have a store
          </h2>
          <p className="text-gray-400 mb-2">
            {existingStore.storeName}
          </p>
          <p className="text-sm text-gray-600 mb-6">
            {existingStore.storeUrl}
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => router.push(`/dashboard/store/manage/${existingStore.id}`)}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
            >
              Manage Store
            </button>
            <button
              onClick={() => setExistingStore(null)}
              className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-colors"
            >
              Create Another
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Create Your Store</h2>
        <p className="text-gray-400 mt-1">
          Set up your online store in minutes
        </p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-0">
        {STEPS.map((s, i) => {
          const Icon      = s.icon
          const isActive  = step === s.id
          const isDone    = step > s.id
          return (
            <div key={s.id} className="flex items-center flex-1">
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
                  isActive ? "bg-blue-600 text-white"
                  : isDone ? "bg-green-500/10 text-green-400"
                  : "text-gray-600"
                }`}
              >
                {isDone
                  ? <Check size={16} />
                  : <Icon size={16} />
                }
                <span className="text-sm font-medium hidden md:block">
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-px mx-2 ${
                  isDone ? "bg-green-500/30" : "bg-gray-800"
                }`} />
              )}
            </div>
          )
        })}
      </div>

      {/* Step Content */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">

        {/* ── Step 1: Store Info ─────────────── */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">
                Store Information
              </h3>
              <p className="text-gray-500 text-sm">
                Give your store a name and description
              </p>
            </div>

            {/* Store Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Store Name *
              </label>
              <input
                value={form.storeName}
                onChange={(e) => update("storeName", e.target.value)}
                placeholder="TechMart, FashionHub, etc."
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Slug preview */}
            {form.slug && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-500">Your store URL:</span>
                <span className="font-mono text-blue-400">
                  nexaos.com/store/{form.slug}
                </span>
                {checking && (
                  <Loader2 size={14} className="text-gray-500 animate-spin" />
                )}
                {!checking && slugAvailable === true && (
                  <span className="text-green-400 flex items-center gap-1">
                    <Check size={14} /> Available
                  </span>
                )}
                {!checking && slugAvailable === false && (
                  <span className="text-red-400 flex items-center gap-1">
                    <AlertCircle size={14} /> Taken
                  </span>
                )}
              </div>
            )}

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Store Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="What does your store sell? Who is your target customer?"
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none"
              />
            </div>

            {/* AI Generate Description */}
            <button
              onClick={async () => {
                if (!form.storeName) {
                  toast.error("Enter store name first")
                  return
                }
                setLoading(true)
                try {
                  const token = await getToken()
                  const res   = await fetch(
                    "http://localhost:4008/api/ai/generate",
                    {
                      method:  "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization:  `Bearer ${token}`,
                      },
                      body: JSON.stringify({
                        type:    "product_description",
                        context: `Store named "${form.storeName}" selling ${form.category || "various products"}`,
                      }),
                    }
                  )
                  const data = await res.json()
                  if (data.success) {
                    update("description", data.data.result)
                    toast.success("AI generated description!")
                  }
                } catch {
                  toast.error("AI generation failed")
                } finally {
                  setLoading(false)
                }
              }}
              disabled={loading || !form.storeName}
              className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 disabled:opacity-50 transition-colors"
            >
              {loading
                ? <Loader2 size={14} className="animate-spin" />
                : <Sparkles size={14} />
              }
              Generate with AI
            </button>
          </div>
        )}

        {/* ── Step 2: Category + Currency ────── */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">
                Store Category
              </h3>
              <p className="text-gray-500 text-sm">
                What type of products will you sell?
              </p>
            </div>

            {/* Category Grid */}
            <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
              {STORE_CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => update("category", cat.value)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    form.category === cat.value
                      ? "border-blue-500 bg-blue-500/10"
                      : "border-gray-700 bg-gray-800 hover:border-gray-600"
                  }`}
                >
                  <div className="text-2xl mb-1">{cat.emoji}</div>
                  <p className="text-xs font-medium text-white leading-tight">
                    {cat.label}
                  </p>
                </button>
              ))}
            </div>

            {/* Currency */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Currency
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {CURRENCIES.map((cur) => (
                  <button
                    key={cur.value}
                    onClick={() => update("currency", cur.value)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      form.currency === cur.value
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-gray-700 bg-gray-800 hover:border-gray-600"
                    }`}
                  >
                    <div className="text-lg font-bold text-white">
                      {cur.symbol}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{cur.label}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 3: Appearance ─────────────── */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">
                Store Appearance
              </h3>
              <p className="text-gray-500 text-sm">
                Choose how your store looks to customers
              </p>
            </div>

            {/* Theme */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Theme
              </label>
              <div className="grid grid-cols-3 gap-3">
                {THEMES.map((theme) => (
                  <button
                    key={theme.value}
                    onClick={() => update("theme", theme.value)}
                    className={`rounded-xl border overflow-hidden transition-all ${
                      form.theme === theme.value
                        ? "border-blue-500 ring-2 ring-blue-500/30"
                        : "border-gray-700 hover:border-gray-600"
                    }`}
                  >
                    {/* Theme preview */}
                    <div
                      className="h-16 flex items-center justify-center"
                      style={{ background: theme.bg }}
                    >
                      <div className="space-y-1.5 w-16">
                        <div
                          className="h-1.5 rounded-full w-full opacity-60"
                          style={{ background: theme.text }}
                        />
                        <div
                          className="h-1.5 rounded-full w-3/4 opacity-40"
                          style={{ background: theme.text }}
                        />
                        <div
                          className="h-1.5 rounded-full w-1/2 opacity-20"
                          style={{ background: theme.text }}
                        />
                      </div>
                    </div>
                    <div className="p-2 bg-gray-800">
                      <p className="text-xs font-medium text-white text-center">
                        {theme.label}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Color */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Primary Color
              </label>
              <div className="flex gap-3 flex-wrap">
                {PRIMARY_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => update("primaryColor", color)}
                    className={`w-10 h-10 rounded-xl transition-all ${
                      form.primaryColor === color
                        ? "ring-2 ring-white ring-offset-2 ring-offset-gray-900 scale-110"
                        : "hover:scale-105"
                    }`}
                    style={{ background: color }}
                  />
                ))}
              </div>
            </div>

            {/* Live Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Preview
              </label>
              <div
                className="rounded-xl p-6 border border-gray-700"
                style={{
                  background: THEMES.find((t) => t.value === form.theme)?.bg || "#09090b"
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                    style={{ background: form.primaryColor }}
                  >
                    {form.storeName?.[0]?.toUpperCase() || "S"}
                  </div>
                  <div>
                    <p
                      className="font-bold text-sm"
                      style={{
                        color: THEMES.find((t) => t.value === form.theme)?.text || "#fff"
                      }}
                    >
                      {form.storeName || "Your Store"}
                    </p>
                    <p className="text-xs opacity-50"
                      style={{
                        color: THEMES.find((t) => t.value === form.theme)?.text || "#fff"
                      }}
                    >
                      {STORE_CATEGORIES.find((c) => c.value === form.category)?.label || "Store"}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[1,2,3].map((i) => (
                    <div
                      key={i}
                      className="rounded-lg p-3"
                      style={{ background: "rgba(255,255,255,0.05)" }}
                    >
                      <div
                        className="h-12 rounded mb-2"
                        style={{ background: "rgba(255,255,255,0.08)" }}
                      />
                      <div
                        className="h-2 rounded w-3/4 mb-1"
                        style={{ background: "rgba(255,255,255,0.15)" }}
                      />
                      <div
                        className="h-2 rounded w-1/2"
                        style={{ background: form.primaryColor, opacity: 0.7 }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 4: Review ─────────────────── */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">
                Review & Create
              </h3>
              <p className="text-gray-500 text-sm">
                Everything looks good? Create your store!
              </p>
            </div>

            {/* Summary */}
            <div className="space-y-3">
              {[
                {
                  label: "Store Name",
                  value: form.storeName,
                },
                {
                  label: "Store URL",
                  value: `nexaos.com/store/${form.slug}`,
                },
                {
                  label: "Category",
                  value: STORE_CATEGORIES.find((c) => c.value === form.category)?.label || "—",
                },
                {
                  label: "Currency",
                  value: CURRENCIES.find((c) => c.value === form.currency)?.label || "—",
                },
                {
                  label: "Theme",
                  value: THEMES.find((t) => t.value === form.theme)?.label || "—",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between py-3 border-b border-gray-800"
                >
                  <p className="text-sm text-gray-400">{item.label}</p>
                  <p className="text-sm font-medium text-white">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Color preview */}
            <div className="flex items-center gap-3">
              <p className="text-sm text-gray-400">Primary Color</p>
              <div
                className="w-6 h-6 rounded-full"
                style={{ background: form.primaryColor }}
              />
              <p className="text-sm text-white font-mono">{form.primaryColor}</p>
            </div>

            {/* What happens next */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <p className="text-sm font-semibold text-blue-400 mb-2">
                What happens after you create:
              </p>
              <ul className="text-xs text-blue-300 space-y-1">
                <li>✅ Your store is created instantly</li>
                <li>✅ 3 default categories added automatically</li>
                <li>✅ You get a unique store URL</li>
                <li>✅ You can start adding products immediately</li>
                <li>✅ Share your store URL with customers</li>
              </ul>
            </div>
          </div>
        )}

      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
          className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 text-gray-300 rounded-xl font-medium transition-colors"
        >
          Back
        </button>

        <div className="flex items-center gap-2">
          {STEPS.map((s) => (
            <div
              key={s.id}
              className={`w-2 h-2 rounded-full transition-all ${
                step === s.id
                  ? "bg-blue-500 w-6"
                  : step > s.id
                  ? "bg-green-500"
                  : "bg-gray-700"
              }`}
            />
          ))}
        </div>

        {step < 4 ? (
          <button
            onClick={() => {
              if (step === 1 && !form.storeName) {
                toast.error("Enter a store name")
                return
              }
              if (step === 1 && slugAvailable === false) {
                toast.error("Store name is taken")
                return
              }
              if (step === 2 && !form.category) {
                toast.error("Select a category")
                return
              }
              setStep((s) => s + 1)
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
          >
            Next
            <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={createStore}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-xl font-medium transition-colors"
          >
            {loading
              ? <><Loader2 size={16} className="animate-spin" /> Creating...</>
              : <><Check size={16} /> Create Store</>
            }
          </button>
        )}
      </div>

    </div>
  )
}