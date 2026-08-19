"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { ArrowLeft, Send, FileText } from "lucide-react"
import Link from "next/link"
import toast from "react-hot-toast"

export default function ComposePage() {
  const router       = useRouter()
  const { getToken } = useAuth()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    to:      "",
    cc:      "",
    subject: "",
    body:    "",
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4000/api/mail/send", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      toast.success("Email sent!")
      router.push("/dashboard/mail/sent")
    } catch (error: any) {
      toast.error(error.message || "Failed to send email")
    } finally {
      setLoading(false)
    }
  }

  const handleDraft = async () => {
    try {
      const token = await getToken()
      await fetch("http://localhost:4000/api/mail/draft", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      })
      toast.success("Saved as draft")
      router.push("/dashboard/mail/inbox")
    } catch {
      toast.error("Failed to save draft")
    }
  }

  return (
    <div className="flex gap-6 h-full">

      {/* Mail Sidebar */}
      <div className="w-56 shrink-0">
        <Link
          href="/dashboard/mail/compose"
          className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 text-white rounded-xl font-medium mb-4"
        >
          Compose
        </Link>
        <div className="space-y-1">
          {[
            { label: "Inbox",  href: "/dashboard/mail/inbox"  },
            { label: "Sent",   href: "/dashboard/mail/sent"   },
            { label: "Drafts", href: "/dashboard/mail/drafts" },
          ].map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors text-sm font-medium"
            >
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Compose Form */}
      <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link
            href="/dashboard/mail/inbox"
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h3 className="text-xl font-bold text-white">New Message</h3>
        </div>

        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <input
              name="to"
              type="email"
              required
              placeholder="To"
              value={form.to}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div>
            <input
              name="cc"
              type="email"
              placeholder="CC (optional)"
              value={form.cc}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div>
            <input
              name="subject"
              required
              placeholder="Subject"
              value={form.subject}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div>
            <textarea
              name="body"
              required
              rows={12}
              placeholder="Write your message here..."
              value={form.body}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
            >
              <Send size={16} />
              {loading ? "Sending..." : "Send"}
            </button>
            <button
              type="button"
              onClick={handleDraft}
              className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold rounded-xl transition-colors"
            >
              <FileText size={16} />
              Save Draft
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}