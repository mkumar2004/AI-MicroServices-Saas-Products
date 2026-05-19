"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Mail,
  HeadphonesIcon,
  BookOpen,
  UserCircle,
  Brain,
  Zap,
  BarChart3,
  Settings,
  ClipboardList
} from "lucide-react"

const navItems = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "PRODUCTS",
    type: "heading",
  },
  {
    label: "NexaStore",
    href: "/dashboard/store/builder",
    icon: ShoppingCart,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    label: "NexaCRM",
    href: "/dashboard/crm",
    icon: Users,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    label: "NexaMail",
    href: "/dashboard/mail",
    icon: Mail,
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    label: "NexaDesk",
    href: "/dashboard/desk",
    icon: HeadphonesIcon,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
  {
    label: "NexaBooks",
    href: "/dashboard/books",
    icon: BookOpen,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  {
    label: "NexaHR",
    href: "/dashboard/hr",
    icon: UserCircle,
    color: "text-pink-400",
    bg: "bg-pink-500/10",
  },
  {
    label: "NexaAI",
    href: "/dashboard/ai",
    icon: Brain,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
  {
    label: "NexaFlow",
    href: "/dashboard/flow",
    icon: Zap,
    color: "text-red-400",
    bg: "bg-red-500/10",
  },
  {
    label: "INSIGHTS",
    type: "heading",
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
  },
  {
    label: "Settings",
    href: "/dashboard/flow/settings",
    icon: Settings,
    color: "text-gray-400",
    bg: "bg-gray-500/10",
  },
   {
    label: "Docs",
    href: "/dashboard/store/docs",
    icon: ClipboardList,
    color: "text-gray-400",
    bg: "bg-gray-500/10",
  },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 flex flex-col z-50">

      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-xl font-black text-white">
          Tech<span className="text-blue-500">Mart</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">Business Platform</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems.map((item, index) => {
          if (item.type === "heading") {
            return (
              <p
                key={index}
                className="text-xs font-semibold text-gray-600 uppercase tracking-wider pt-4 pb-1 px-2"
              >
                {item.label}
              </p>
            )
          }

          const Icon = item.icon!
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href!}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? "bg-white/20" : item.bg || "bg-gray-800"}`}>
                <Icon size={15} className={isActive ? "text-white" : item.color || "text-gray-400"} />
              </div>
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-gray-800">
        <div className="bg-gray-800 rounded-xl p-3">
          <p className="text-xs text-gray-400">Free Plan</p>
          <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
            <div className="bg-blue-500 h-1.5 rounded-full w-1/4" />
          </div>
          <p className="text-xs text-gray-500 mt-1">25% used</p>
        </div>
      </div>

    </aside>
  )
}