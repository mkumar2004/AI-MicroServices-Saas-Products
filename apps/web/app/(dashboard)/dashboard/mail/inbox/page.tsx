"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { Inbox, PenSquare, Trash2 } from "lucide-react"
import toast from "react-hot-toast"

interface Email {
  id:        string
  from:      string
  to:        string
  subject:   string
  body:      string
  read:      boolean
  createdAt: string
}

export default function InboxPage() {
  const { getToken } = useAuth()
  const [emails,  setEmails]  = useState<Email[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Email | null>(null)

  const fetchEmails = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4000/api/mail?folder=inbox", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setEmails(data.data)
    } catch {
      toast.error("Failed to load emails")
    } finally {
      setLoading(false)
    }
  }

  const deleteEmail = async (id: string) => {
    try {
      const token = await getToken()
      await fetch(`http://localhost:4000/api/mail/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Email deleted")
      setSelected(null)
      fetchEmails()
    } catch {
      toast.error("Failed to delete")
    }
  }

  useEffect(() => { fetchEmails() }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex gap-6 h-full">

      {/* Mail Sidebar */}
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
            { label: "Inbox",  href: "/dashboard/mail/inbox",  active: true  },
            { label: "Sent",   href: "/dashboard/mail/sent",   active: false },
            { label: "Drafts", href: "/dashboard/mail/drafts", active: false },
          ].map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium ${
                f.active ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              <Inbox size={15} />
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Email List */}
      <div className="w-72 shrink-0 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-gray-800">
          <h3 className="font-semibold text-white">Inbox</h3>
          <p className="text-xs text-gray-500 mt-0.5">{emails.length} emails</p>
        </div>

        {emails.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-600">
            <Inbox size={32} className="mb-2" />
            <p className="text-sm">No emails yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800 overflow-y-auto max-h-[600px]">
            {emails.map((email) => (
              <button
                key={email.id}
                onClick={() => setSelected(email)}
                className={`w-full text-left p-4 hover:bg-gray-800/50 transition-colors ${
                  selected?.id === email.id ? "bg-gray-800" : ""
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <p className={`text-sm font-medium ${email.read ? "text-gray-400" : "text-white"}`}>
                    {email.from}
                  </p>
                  <p className="text-xs text-gray-600">
                    {new Date(email.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <p className={`text-sm truncate ${email.read ? "text-gray-500" : "text-gray-300 font-medium"}`}>
                  {email.subject}
                </p>
                {!email.read && (
                  <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mt-1" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Email View */}
      <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl p-6">
        {selected ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">{selected.subject}</h3>
                <p className="text-sm text-gray-400 mt-1">
                  From: <span className="text-gray-300">{selected.from}</span>
                </p>
                <p className="text-sm text-gray-400">
                  To: <span className="text-gray-300">{selected.to}</span>
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => deleteEmail(selected.id)}
                className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="border-t border-gray-800 pt-4">
              <div
                className="text-gray-300 text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: selected.body }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-600">
            <div className="text-center">
              <Inbox size={40} className="mx-auto mb-3" />
              <p className="font-medium">Select an email to read</p>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}