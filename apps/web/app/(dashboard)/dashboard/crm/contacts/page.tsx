"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { Plus, Trash2, Pencil, Users } from "lucide-react"
import toast from "react-hot-toast"

interface Contact {
  id:        string
  firstName: string
  lastName:  string
  email:     string
  phone:     string
  company:   string
  status:    string
}

const statusColors: Record<string, string> = {
  lead:     "bg-blue-500/10 text-blue-400",
  prospect: "bg-yellow-500/10 text-yellow-400",
  customer: "bg-green-500/10 text-green-400",
  churned:  "bg-red-500/10 text-red-400",
}

export default function ContactsPage() {
  const { getToken } = useAuth()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading,  setLoading]  = useState(true)

  const fetchContacts = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4003/api/crm/contacts", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setContacts(data.data)
    } catch {
      toast.error("Failed to load contacts")
    } finally {
      setLoading(false)
    }
  }

  const deleteContact = async (id: string) => {
    if (!confirm("Delete this contact?")) return
    try {
      const token = await getToken()
      await fetch(`http://localhost:4003/api/crm/contacts/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Contact deleted")
      fetchContacts()
    } catch {
      toast.error("Failed to delete")
    }
  }

  useEffect(() => { fetchContacts() }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Contacts</h2>
          <p className="text-gray-400 mt-1">{contacts.length} contacts total</p>
        </div>
        <Link
          href="/dashboard/crm/contacts/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          Add Contact
        </Link>
      </div>

      {/* Empty */}
      {contacts.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <Users size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No contacts yet</p>
          <p className="text-gray-600 text-sm mt-1">Add your first contact</p>
          <Link
            href="/dashboard/crm/contacts/new"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={14} />
            Add Contact
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Name</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Email</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Company</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {contacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-semibold">
                          {contact.firstName[0]}{contact.lastName?.[0]}
                        </span>
                      </div>
                      <p className="font-medium text-white">
                        {contact.firstName} {contact.lastName}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-400 text-sm">{contact.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-400 text-sm">{contact.company || "—"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[contact.status] || "bg-gray-700 text-gray-400"}`}>
                      {contact.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => deleteContact(contact.id)}
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}