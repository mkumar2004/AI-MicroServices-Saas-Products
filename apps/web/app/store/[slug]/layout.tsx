import { ReactNode } from "react"

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-950">
      {children}
    </div>
  )
}