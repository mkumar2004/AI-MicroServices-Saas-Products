"use client"
import { useEffect, useState } from "react"
import { useAuth }             from "@/context/AuthContext"
import {
  CheckCircle, XCircle, ExternalLink,
  Mail, FileSpreadsheet, Calendar,
  Youtube, HardDrive,
} from "lucide-react"
import toast from "react-hot-toast"

export default function FlowSettingsPage() {
  const { getToken }  = useAuth()
  const [googleConnected, setGoogleConnected] = useState(false)
  const [loading,         setLoading]         = useState(true)
  const [connecting,      setConnecting]      = useState(false)

  useEffect(() => {
    checkStatus()
    // Check URL params for callback result
    const params = new URLSearchParams(window.location.search)
    if (params.get("google") === "connected") {
      toast.success("Google connected successfully! 🎉")
      setGoogleConnected(true)
    }
    if (params.get("google") === "error") {
      toast.error("Google connection failed: " + params.get("msg"))
    }
  }, [])

  const checkStatus = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4009/api/flow/google/status", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      setGoogleConnected(data.connected)
    } catch {
      setGoogleConnected(false)
    } finally {
      setLoading(false)
    }
  }

  const connectGoogle = async () => {
    setConnecting(true)
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4009/api/flow/google/auth", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        window.location.href = data.data.url
      }
    } catch {
      toast.error("Failed to get auth URL")
      setConnecting(false)
    }
  }

  const disconnectGoogle = async () => {
    if (!confirm("Disconnect Google?")) return
    try {
      const token = await getToken()
      await fetch("http://localhost:4009/api/flow/google/disconnect", {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      setGoogleConnected(false)
      toast.success("Google disconnected")
    } catch {
      toast.error("Failed to disconnect")
    }
  }

  const googleServices = [
    { icon: Mail,          label: "Gmail",          desc: "Send and read emails"     },
    { icon: FileSpreadsheet,label:"Google Sheets",  desc: "Read and write data"      },
    { icon: Calendar,      label: "Google Calendar",desc: "Create events and meetings"},
    { icon: Youtube,       label: "YouTube",        desc: "Upload and schedule videos"},
    { icon: HardDrive,     label: "Google Drive",   desc: "Upload and read files"    },
  ]

  return (
    <div className="max-w-2xl space-y-8">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">NexaFlow Settings</h2>
        <p className="text-gray-400 mt-1">Connect external services to use in workflows</p>
      </div>

      {/* Google Connection */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-7 h-7">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            </div>
            <div>
              <p className="font-bold text-white text-lg">Google Workspace</p>
              <p className="text-sm text-gray-400">Gmail, Sheets, Calendar, YouTube, Drive</p>
            </div>
          </div>

          {loading ? (
            <div className="w-6 h-6 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
          ) : googleConnected ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
                <CheckCircle size={16} />
                Connected
              </div>
              <button
                onClick={disconnectGoogle}
                className="px-3 py-1.5 text-xs text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-500/60 rounded-lg transition-colors"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={connectGoogle}
              disabled={connecting}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              <ExternalLink size={14} />
              {connecting ? "Connecting..." : "Connect Google"}
            </button>
          )}
        </div>

        {/* Services list */}
        <div className="grid grid-cols-1 gap-2">
          {googleServices.map((service) => {
            const Icon = service.icon
            return (
              <div
                key={service.label}
                className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl"
              >
                <Icon size={16} className={googleConnected ? "text-green-400" : "text-gray-600"} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{service.label}</p>
                  <p className="text-xs text-gray-500">{service.desc}</p>
                </div>
                {googleConnected
                  ? <CheckCircle size={14} className="text-green-400" />
                  : <XCircle    size={14} className="text-gray-600"   />
                }
              </div>
            )
          })}
        </div>

        {!googleConnected && (
          <div className="mt-4 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
            <p className="text-sm text-blue-400 font-medium mb-1">
              How to connect Google:
            </p>
            <ol className="text-xs text-gray-400 space-y-1 list-decimal list-inside">
              <li>Click "Connect Google" button above</li>
              <li>Sign in with your Google account</li>
              <li>Allow NexaOS permissions</li>
              <li>You'll be redirected back here</li>
            </ol>
          </div>
        )}
      </div>

      {/* SMTP Fallback */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="font-semibold text-white mb-2">SMTP Fallback (Gmail)</h3>
        <p className="text-sm text-gray-400 mb-4">
          If Google OAuth is not connected, Gmail Send uses SMTP. Add these to your `.env` file:
        </p>
        <div className="bg-gray-800 rounded-xl p-4 font-mono text-xs text-gray-300 space-y-1">
          <p><span className="text-blue-400">MAIL_USER</span>=<span className="text-green-400">"your@gmail.com"</span></p>
          <p><span className="text-blue-400">MAIL_PASS</span>=<span className="text-green-400">"xxxx xxxx xxxx xxxx"</span></p>
          <p><span className="text-blue-400">MAIL_FROM</span>=<span className="text-green-400">"NexaOS &lt;your@gmail.com&gt;"</span></p>
        </div>
        <p className="text-xs text-gray-600 mt-3">
          Get App Password: Google Account → Security → 2-Step Verification → App Passwords
        </p>
      </div>

    </div>
  )
}