"use client"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import {
  ShoppingCart, Search, Star,
  Filter, ChevronDown, Heart,
  Truck, Shield, RefreshCw,
  Sparkles, Package, MapPin,
  Phone, Mail, Menu, X,
} from "lucide-react"

interface Product {
  id:          string
  name:        string
  price:       number
  comparePrice?: number
  images?:     string[]
  category?:   string
  stock:       number
  tags?:       string[]
  brand?:      string
  slug?:       string
}

interface Store {
  id:           string
  storeName:    string
  slug:         string
  description:  string
  primaryColor: string
  theme:        string
  category:     string
  currency:     string
  logo?:        string
}

interface CartItem {
  product:  Product
  quantity: number
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$", INR: "₹", EUR: "€",
  GBP: "£", AED: "د.إ", SGD: "S$",
}

export default function StorePage() {
  const { slug }  = useParams()
  const router    = useRouter()

  const [store,      setStore]      = useState<Store | null>(null)
  const [products,   setProducts]   = useState<Product[]>([])
  const [filtered,   setFiltered]   = useState<Product[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [cart,       setCart]       = useState<CartItem[]>([])
  const [showCart,   setShowCart]   = useState(false)
  const [showMenu,   setShowMenu]   = useState(false)
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState("")
  const [activecat,  setActiveCat]  = useState("All")
  const [sortBy,     setSortBy]     = useState("default")
  const [wishlist,   setWishlist]   = useState<string[]>([])
  const [notFound,   setNotFound]   = useState(false)

  // ─── Load store + products ─────────────────
  useEffect(() => {
    const load = async () => {
      try {
        // Get store by slug
        const storeRes = await fetch(
          `http://localhost:4002/api/store/builder/public/${slug}`
        )
        const storeData = await storeRes.json()

        if (!storeData.success) {
          setNotFound(true)
          setLoading(false)
          return
        }

        setStore(storeData.data)

        // Get products for this store
        const productsRes = await fetch(
          `http://localhost:4002/api/store/products/public?storeSlug=${slug}`
        )
        const productsData = await productsRes.json()

        const prods = productsData.data || []
        setProducts(prods)
        setFiltered(prods)

        // Extract categories
        const cats = ["All", ...Array.from(new Set(
  prods.map((p: Product) => p.category).filter(Boolean)
))] as string[]
        setCategories(cats)

      } catch (err) {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [slug])

  // ─── Filter + Sort ─────────────────────────
  useEffect(() => {
    let result = [...products]

    if (search) {
      result = result.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category?.toLowerCase().includes(search.toLowerCase()) ||
        p.brand?.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (activecat !== "All") {
      result = result.filter((p) => p.category === activecat)
    }

    if (sortBy === "price_low")  result.sort((a, b) => a.price - b.price)
    if (sortBy === "price_high") result.sort((a, b) => b.price - a.price)
    if (sortBy === "name")       result.sort((a, b) => a.name.localeCompare(b.name))

    setFiltered(result)
  }, [search, activecat, sortBy, products])

  // ─── Cart functions ────────────────────────
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id)
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      }
      return [...prev, { product, quantity: 1 }]
    })
    setShowCart(true)
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId))
  }

  const updateCartQty = (productId: string, qty: number) => {
    if (qty < 1) { removeFromCart(productId); return }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity: qty } : i
      )
    )
  }

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    )
  }

  const cartTotal   = cart.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const cartCount   = cart.reduce((s, i) => s + i.quantity, 0)
  const currency    = CURRENCY_SYMBOLS[store?.currency || "USD"] || "$"
  const primaryColor = store?.primaryColor || "#3b82f6"

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Loading store...</p>
      </div>
    </div>
  )

  if (notFound) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <Package size={48} className="text-gray-700 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Store not found</h2>
        <p className="text-gray-400 mb-6">
          The store "{slug}" doesn't exist or has been removed.
        </p>
        <Link
          href="/"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          Go Home
        </Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200">

      {/* ── NAVBAR ──────────────────────────── */}
      <nav className="sticky top-0 z-40 bg-gray-950/95 backdrop-blur border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-sm"
              style={{ background: primaryColor }}
            >
              {store?.storeName[0]}
            </div>
            <span className="font-bold text-white text-lg">
              {store?.storeName}
            </span>
          </div>

          {/* Search — desktop */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gray-600"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCart(true)}
              className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-colors"
              style={{ background: primaryColor }}
            >
              <ShoppingCart size={16} />
              <span className="hidden md:block">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="md:hidden p-2 text-gray-400 hover:text-white"
            >
              {showMenu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none"
            />
          </div>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────── */}
      <div
        className="relative overflow-hidden py-16 px-4"
        style={{
          background: `linear-gradient(135deg, ${primaryColor}20, transparent)`,
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="max-w-xl">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-4"
              style={{
                background: `${primaryColor}20`,
                color:      primaryColor,
                border:     `1px solid ${primaryColor}40`,
              }}
            >
              <Sparkles size={12} />
              {store?.category || "Online Store"}
            </div>
            <h1 className="text-4xl font-bold text-white mb-3">
              Welcome to {store?.storeName}
            </h1>
            <p className="text-gray-400 text-lg mb-6">
              {store?.description || "Discover amazing products at great prices"}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
                className="flex items-center gap-2 px-6 py-3 text-white font-semibold rounded-xl transition-all hover:opacity-90"
                style={{ background: primaryColor }}
              >
                Shop Now
                <ChevronDown size={16} />
              </button>
              <button className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium rounded-xl transition-colors">
                View Deals
              </button>
            </div>
          </div>
        </div>

        {/* Decorative circles */}
        <div
          className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-5 -translate-y-1/2 translate-x-1/2"
          style={{ background: primaryColor }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-48 h-48 rounded-full opacity-5 translate-y-1/2"
          style={{ background: primaryColor }}
        />
      </div>

      {/* ── FEATURES ────────────────────────── */}
      <div className="border-b border-gray-800 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Truck,     label: "Free Shipping",    desc: "On orders over $500"  },
              { icon: Shield,    label: "Secure Payments",  desc: "256-bit SSL encrypted" },
              { icon: RefreshCw, label: "Easy Returns",     desc: "30 day return policy"  },
              { icon: Phone,     label: "24/7 Support",     desc: "Always here for you"   },
            ].map((f) => {
              const Icon = f.icon
              return (
                <div key={f.label} className="flex items-center gap-3 py-2">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: `${primaryColor}20` }}
                  >
                    <Icon size={15} style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{f.label}</p>
                    <p className="text-xs text-gray-500">{f.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── PRODUCTS ────────────────────────── */}
      <div id="products" className="max-w-7xl mx-auto px-4 py-10">

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">Products</h2>
            <p className="text-gray-500 text-sm mt-0.5">
              {filtered.length} products found
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Category filters */}
            <div className="flex gap-2 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCat(cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    activecat === cat
                      ? "text-white"
                      : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
                  }`}
                  style={activecat === cat ? { background: primaryColor } : {}}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="pl-3 pr-8 py-2 bg-gray-900 border border-gray-800 rounded-xl text-sm text-gray-300 focus:outline-none appearance-none cursor-pointer"
              >
                <option value="default">Default</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="name">Name A-Z</option>
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <Package size={48} className="text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-lg font-medium">No products found</p>
            <p className="text-gray-600 text-sm mt-1">
              {search ? `No results for "${search}"` : "This store has no products yet"}
            </p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-4 text-sm text-blue-400 hover:text-blue-300"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((product) => {
              const inCart     = cart.some((i) => i.product.id === product.id)
              const inWishlist = wishlist.includes(product.id)
              const discount   = product.comparePrice
                ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
                : 0

              return (
                <div
                  key={product.id}
                  className="group bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-gray-700 transition-all hover:shadow-lg hover:shadow-black/20"
                >
                  {/* Image */}
                  <div className="relative aspect-square bg-gray-800 overflow-hidden">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package size={32} className="text-gray-600" />
                      </div>
                    )}

                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {discount > 0 && (
                        <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-lg">
                          -{discount}%
                        </span>
                      )}
                      {product.stock === 0 && (
                        <span className="px-2 py-0.5 bg-gray-800 text-gray-400 text-xs rounded-lg border border-gray-700">
                          Out of Stock
                        </span>
                      )}
                      {product.stock > 0 && product.stock <= 5 && (
                        <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-lg border border-yellow-500/30">
                          Only {product.stock} left
                        </span>
                      )}
                    </div>

                    {/* Wishlist */}
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="absolute top-2 right-2 w-8 h-8 bg-gray-900/80 backdrop-blur rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Heart
                        size={15}
                        className={inWishlist ? "text-red-400 fill-red-400" : "text-gray-400"}
                      />
                    </button>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    {product.brand && (
                      <p className="text-xs text-gray-500 mb-1">{product.brand}</p>
                    )}
                    <h3 className="font-medium text-white text-sm leading-snug mb-2 line-clamp-2">
                      {product.name}
                    </h3>

                    {/* Stars (decorative) */}
                    <div className="flex items-center gap-1 mb-3">
                      {[1,2,3,4,5].map((s) => (
                        <Star
                          key={s}
                          size={11}
                          className={s <= 4 ? "text-yellow-400 fill-yellow-400" : "text-gray-700"}
                        />
                      ))}
                      <span className="text-xs text-gray-500 ml-1">(4.0)</span>
                    </div>

                    {/* Price */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg font-bold text-white">
                        {currency}{product.price.toLocaleString()}
                      </span>
                      {product.comparePrice && (
                        <span className="text-sm text-gray-500 line-through">
                          {currency}{product.comparePrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Add to cart */}
                    <button
                      onClick={() => product.stock > 0 && addToCart(product)}
                      disabled={product.stock === 0}
                      className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        product.stock === 0
                          ? "bg-gray-800 text-gray-600 cursor-not-allowed"
                          : inCart
                          ? "text-white"
                          : "text-white hover:opacity-90"
                      }`}
                      style={
                        product.stock > 0
                          ? {
                              background: inCart
                                ? "#22c55e"
                                : primaryColor,
                            }
                          : {}
                      }
                    >
                      {product.stock === 0
                        ? "Out of Stock"
                        : inCart
                        ? "✓ Added to Cart"
                        : "Add to Cart"
                      }
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── FOOTER ──────────────────────────── */}
      <footer className="border-t border-gray-800 bg-gray-900 py-10 px-4 mt-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-xs"
                  style={{ background: primaryColor }}
                >
                  {store?.storeName[0]}
                </div>
                <span className="font-bold text-white">{store?.storeName}</span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                {store?.description || "Your trusted online store"}
              </p>
            </div>
            <div>
              <p className="font-semibold text-white mb-3">Quick Links</p>
              <div className="space-y-2">
                {["Home", "Products", "About", "Contact"].map((link) => (
                  <p key={link}>
                    <a href="#" className="text-sm text-gray-500 hover:text-white transition-colors">
                      {link}
                    </a>
                  </p>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold text-white mb-3">Contact</p>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Mail size={14} />
                  <span>support@{store?.slug}.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={14} />
                  <span>+91 98765 43210</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} />
                  <span>India</span>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 text-center text-sm text-gray-600">
            <p>© 2026 {store?.storeName} · Powered by <span style={{ color: primaryColor }}>NexaStore</span></p>
          </div>
        </div>
      </footer>

      {/* ── CART DRAWER ─────────────────────── */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="flex-1 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCart(false)}
          />

          {/* Drawer */}
          <div className="w-full max-w-md bg-gray-900 border-l border-gray-800 flex flex-col h-full">

            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-800">
              <h3 className="font-bold text-white flex items-center gap-2">
                <ShoppingCart size={18} />
                Cart ({cartCount})
              </h3>
              <button
                onClick={() => setShowCart(false)}
                className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingCart size={40} className="text-gray-700 mx-auto mb-3" />
                  <p className="text-gray-400">Your cart is empty</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.product.id} className="flex gap-3 items-center">
                    <div className="w-14 h-14 bg-gray-800 rounded-xl overflow-hidden flex items-center justify-center shrink-0">
                      {item.product.images?.[0] ? (
                        <img src={item.product.images[0]} className="w-full h-full object-cover" />
                      ) : (
                        <Package size={18} className="text-gray-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-gray-400 mt-0.5">
                        {currency}{item.product.price.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                        className="w-7 h-7 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center justify-center text-sm"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-white text-sm">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                        className="w-7 h-7 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center justify-center text-sm"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-gray-600 hover:text-red-400 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-gray-800 space-y-4">
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-white">Total</span>
                  <span className="text-white">
                    {currency}{cartTotal.toLocaleString()}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowCart(false)
                    router.push(`/store/${slug}/checkout`)
                  }}
                  className="w-full py-3.5 text-white font-bold rounded-xl transition-all hover:opacity-90"
                  style={{ background: primaryColor }}
                >
                  Checkout
                </button>
                <button
                  onClick={() => setShowCart(false)}
                  className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium rounded-xl transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  )
}