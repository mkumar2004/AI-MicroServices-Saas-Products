// "use client"
// import { useEffect } from "react"
// import { useRouter } from "next/navigation"
// import { useAuth } from "@/context/AuthContext"
// import Sidebar   from "@/components/dashboard/Sidebar"
// import Topbar    from "@/components/dashboard/Topbar"
// import AIWidget  from "@/components/dashboard/AIWidget"

// export default function DashboardLayout({
//   children,
// }: {
//   children: React.ReactNode
// }) {
//   const { user, loading } = useAuth()
//   const router = useRouter()

//   useEffect(() => {
//     if (!loading && !user) {
//       router.push("/login")
//     }
//   }, [user, loading, router])

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-950 flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-10 h-10 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
//           <p className="text-gray-400">Loading NexaOS...</p>
//         </div>
//       </div>
//     )
//   }

//   if (!user) return null

//   return (
//     <div className="min-h-screen bg-gray-950 flex">
//       <Sidebar />
//       <div className="flex-1 flex flex-col ml-64">
//         <Topbar />
//         <main className="flex-1 p-6 overflow-auto">
//           {children}
//         </main>
//       </div>
//       <AIWidget />
//     </div>
//   )
// }
"use client"
import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth }    from "@/context/AuthContext"
import Sidebar        from "@/components/dashboard/Sidebar"
import Topbar         from "@/components/dashboard/Topbar"
import AIWidget       from "@/components/dashboard/AIWidget"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useAuth()
  const router   = useRouter()
  const pathname = usePathname()

  // Full screen for flow editor
  const isEditor = pathname.includes("/flow/editor")

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading NexaOS...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  // Full screen editor — no sidebar/topbar
  if (isEditor) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-gray-950 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Topbar />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
      <AIWidget />
    </div>
  )
}