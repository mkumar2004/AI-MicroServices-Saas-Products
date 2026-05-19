"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Inbox,
  Send,
  FileText,
  Trash2,
  PenSquare,
} from "lucide-react"

const folders = [
  { label: "Inbox",   href: "/dashboard/mail/inbox",   icon: Inbox,    count: 0  },
  { label: "Sent",    href: "/dashboard/mail/sent",    icon: Send,     count: 0  },
  { label: "Drafts",  href: "/dashboard/mail/drafts",  icon: FileText, count: 0  },
  { label: "Trash",   href: "/dashboard/mail/trash",   icon: Trash2,   count: 0  },
]

export default function MailPage() {
  const pathname = usePathname()

  return (
    <div className="flex gap-6 h-full">

      {/* Mail Sidebar */}
      <div className="w-56 shrink-0">

        {/* Compose Button */}
        <Link
          href="/dashboard/mail/compose"
          className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors mb-4"
        >
          <PenSquare size={16} />
          Compose
        </Link>

        {/* Folders */}
        <div className="space-y-1">
          {folders.map((folder) => {
            const Icon     = folder.icon
            const isActive = pathname.includes(folder.href)
            return (
              <Link
                key={folder.href}
                href={folder.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={16} />
                  <span className="text-sm font-medium">{folder.label}</span>
                </div>
                {folder.count > 0 && (
                  <span className="text-xs bg-blue-500 text-white px-1.5 py-0.5 rounded-full">
                    {folder.count}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <Inbox size={40} className="mx-auto mb-3 text-gray-600" />
            <p className="font-medium">Select a folder</p>
            <p className="text-sm mt-1">Choose inbox, sent or drafts</p>
          </div>
        </div>
      </div>

    </div>
  )
}