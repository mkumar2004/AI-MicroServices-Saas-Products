"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { Send, PenSquare } from "lucide-react"
import toast from "react-hot-toast"

interface Email {
  id:        string
  to:        string
  subject:   string
  createdAt: string
}

export default function SentPage() {
  const { getToken } = useAuth()
  const [emails,  setEmails]  = useState<Email[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const token = await getToken()
        const res   = await fetch("http://localhost:4004/api/mail?folder=sent", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data.success) setEmails(data.data)
      } catch {
        toast.error("Failed to load sent emails")
      } finally {
        setLoading(false)
      }
    }
    fetch_()
  }, [])

  return (
    <div className="flex gap-6 h-full">

      {/* Sidebar */}
      <div className="w-56 shrink-0">
        <Link
          href="/dashboard/mail/compose"
          className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors mb-4"
        >
          <PenSquare size={16} />
          Compose
        </Link>
        <div className="space-y-1">
          {[
            { label: "Inbox",  href: "/dashboard/mail/inbox",  active: false },
            { label: "Sent",   href: "/dashboard/mail/sent",   active: true  },
            { label: "Drafts", href: "/dashboard/mail/drafts", active: false },
          ].map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium ${
                f.active ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Sent List */}
      <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-gray-800">
          <h3 className="font-semibold text-white">Sent</h3>
          <p className="text-xs text-gray-500 mt-0.5">{emails.length} emails sent</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : emails.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-600">
            <Send size={32} className="mb-2" />
            <p className="text-sm">No sent emails yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {emails.map((email) => (
              <div key={email.id} className="p-4 hover:bg-gray-800/50 transition-colors">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-white">{email.subject}</p>
                  <p className="text-xs text-gray-600">
                    {new Date(email.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-xs text-gray-500 mt-1">To: {email.to}</p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}