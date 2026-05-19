"use client"
import { useAuth } from "@/context/AuthContext"
import {
  ShoppingCart,
  Users,
  Mail,
  HeadphonesIcon,
  BookOpen,
  UserCircle,
  Brain,
  Zap,
  BarChart3,
  ArrowRight,
} from "lucide-react"
import Link from "next/link"

const products = [
  {
    name: "NexaStore",
    desc: "E-Commerce & Products",
    href: "/dashboard/store",
    icon: ShoppingCart,
    color: "from-blue-600 to-blue-700",
    status: "active",
  },
  {
    name: "NexaCRM",
    desc: "Customer Management",
    href: "/dashboard/crm",
    icon: Users,
    color: "from-purple-600 to-purple-700",
    status: "active",
  },
  {
    name: "NexaMail",
    desc: "Email Client",
    href: "/dashboard/mail",
    icon: Mail,
    color: "from-green-600 to-green-700",
    status: "coming",
  },
  {
    name: "NexaDesk",
    desc: "Support & Live Chat",
    href: "/dashboard/desk",
    icon: HeadphonesIcon,
    color: "from-yellow-600 to-yellow-700",
    status: "coming",
  },
  {
    name: "NexaBooks",
    desc: "Accounting & Invoicing",
    href: "/dashboard/books",
    icon: BookOpen,
    color: "from-orange-600 to-orange-700",
    status: "coming",
  },
  {
    name: "NexaHR",
    desc: "HR & Payroll",
    href: "/dashboard/hr",
    icon: UserCircle,
    color: "from-pink-600 to-pink-700",
    status: "coming",
  },
  {
    name: "NexaAI",
    desc: "AI Assistant",
    href: "/dashboard/ai",
    icon: Brain,
    color: "from-cyan-600 to-cyan-700",
    status: "coming",
  },
  {
    name: "NexaFlow",
    desc: "Workflow Automation",
    href: "/dashboard/flow",
    icon: Zap,
    color: "from-red-600 to-red-700",
    status: "coming",
  },
]

const stats = [
  { label: "Total Revenue",   value: "$0",  change: "0%" },
  { label: "Total Customers", value: "0",   change: "0%" },
  { label: "Open Tickets",    value: "0",   change: "0%" },
  { label: "Active Orders",   value: "0",   change: "0%" },
]

export default function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">

      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-white">
          Welcome back, {user?.displayName?.split(" ")[0]} 👋
        </h2>
        <p className="text-gray-400 mt-1">
          Here is what is happening in your business today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
          >
            <p className="text-sm text-gray-400">{stat.label}</p>
            <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.change} this month</p>
          </div>
        ))}
      </div>

      {/* Products */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Your Products</h3>
          <span className="text-xs text-gray-500">8 total</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((product) => {
            const Icon = product.icon
            return (
              <Link
                key={product.name}
                href={product.href}
                className="bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-2xl p-5 transition-all group"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${product.color} flex items-center justify-center mb-4`}>
                  <Icon size={18} className="text-white" />
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-white">{product.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{product.desc}</p>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-gray-600 group-hover:text-white transition-colors mt-0.5"
                  />
                </div>
                {product.status === "coming" && (
                  <span className="inline-block mt-3 text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full border border-gray-700">
                    Coming soon
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      </div>

    </div>
  )
}