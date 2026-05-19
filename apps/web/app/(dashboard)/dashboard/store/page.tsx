"use client"
import Link from "next/link"
import {
  ShoppingCart,
  Package,
  ClipboardList,
  TrendingUp,
  Plus, Map, CreditCard, Sparkles,Book
} from "lucide-react"
import { useRouter } from "next/navigation"
const storeCards = [
  {
    label: "Total Products",
    value: "0",
    icon: Package,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    label: "Total Orders",
    value: "0",
    icon: ClipboardList,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    label: "Revenue",
    value: "$0",
    icon: TrendingUp,
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    label: "Pending Orders",
    value: "0",
    icon: ShoppingCart,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
  {
    label: "Product Map",
    desc: "See where products are selling",
    href: "/dashboard/store/map",
    icon: Map,
    color: "text-green-400",
    bg: "bg-green-500/10",

  },
  // Add to quickLinks
  {
    label: "Stock",
    desc: "Manage inventory",
    href: "/dashboard/store/stock",
    icon: Package,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
  {
    label: "Checkout Demo",
    desc: "Test payment flow",
    href: "/dashboard/store/checkout",
    icon: CreditCard,
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    label: "AI Assistant",
    desc: "Get AI insights for your store",
    href: "/dashboard/store/assistant",
    icon: Sparkles,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
  label: "Documentation",
  desc:  "API reference and integration",
  href:  "/dashboard/store/docs",
  icon:  Book,
  color: "text-orange-400",
  bg:    "bg-orange-500/10",
}

]
const router = useRouter()
export default function StorePage() {
  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">NexaStore</h2>
          <p className="text-gray-400 mt-1">Manage your products and orders</p>
        </div>
        {/* AI Quick Ask */}
        <div className="bg-gradient-to-r from-violet-600/10 to-blue-600/10 border border-violet-500/20 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-violet-600 rounded-xl flex items-center justify-center">
              <Sparkles size={15} className="text-white" />
            </div>
            <div>
              <p className="font-semibold text-white text-sm">AI Store Assistant</p>
              <p className="text-xs text-gray-400">Ask anything about your store</p>
            </div>
          </div>
          <div className="flex gap-2">
            {[
              "How are my sales?",
              "Low stock products?",
              "Improve my listings",
            ].map((q) => (
              <button
                key={q}
                onClick={() => router.push(
                  `/dashboard/store/assistant?q=${encodeURIComponent(q)}`
                )}
                className="px-3 py-1.5 bg-violet-600/10 hover:bg-violet-600/20 border border-violet-500/20 text-violet-400 rounded-lg text-xs transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
        <Link
          href="/dashboard/store/builder"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          Create Store
        </Link>
        <Link
          href="/dashboard/store/products/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {storeCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
            >
              <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-4`}>
                <Icon size={18} className={card.color} />
              </div>
              <p className="text-2xl font-bold text-white">{card.value}</p>
              <p className="text-sm text-gray-400 mt-1">{card.label}</p>
            </div>
          )
        })}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/dashboard/store/products"
          className="bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-2xl p-6 transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
              <Package size={22} className="text-blue-400" />
            </div>
            <div>
              <p className="font-semibold text-white">Products</p>
              <p className="text-sm text-gray-400">Manage your inventory</p>
            </div>
          </div>
        </Link>
        <Link
          href="/dashboard/store/orders"
          className="bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-2xl p-6 transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
              <ClipboardList size={22} className="text-purple-400" />
            </div>
            <div>
              <p className="font-semibold text-white">Orders</p>
              <p className="text-sm text-gray-400">Track and manage orders</p>
            </div>
          </div>
        </Link>
      </div>

    </div>
  )
}