"use client"
import { useAuth } from "@/context/AuthContext"
import { LogOut, User, Building, Bell } from "lucide-react"

export default function Topbar() {
  const { dbUser, org, logout } = useAuth()

  return (
    <header className="h-16 border-b border-gray-800 bg-gray-900/50 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Organization Information */}
      <div>
        {org && (
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <Building size={12} />
            <span>{org.name}</span>
            <span className="text-gray-700">•</span>
            <span className="text-blue-400">{org.plan} Plan</span>
          </div>
        )}
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-4">
        {/* Notification Icon */}
        <button className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
        </button>

        {/* User Info */}
        <div className="flex items-center gap-3 border-l border-gray-800 pl-4">
          <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-sm uppercase">
            {dbUser?.name ? dbUser.name.charAt(0) : <User size={14} />}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-semibold text-white leading-none">
              {dbUser?.name || "User"}
            </p>
            <p className="text-xs text-gray-400 mt-1.5 capitalize leading-none">
              {dbUser?.role || "Member"}
            </p>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="flex items-center gap-2 px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/30 text-red-400 hover:text-red-300 text-sm font-medium rounded-xl transition-all duration-200"
        >
          <LogOut size={15} />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  )
}