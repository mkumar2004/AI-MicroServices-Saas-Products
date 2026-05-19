"use client"
import { useState } from "react"
import { useFlowStore } from "./store/flowStore"
import {
  Zap, Clock, Globe, MousePointer, Mail, ShoppingCart,
  Brain, Sparkles, Tag, FileText, Languages, MessageSquare,
  GitBranch, RotateCcw, Clock as WaitIcon, AlertCircle,
  FileSpreadsheet, Calendar, Youtube, Phone, Send,
  Database, Users, ChevronDown, ChevronRight, Search,  Bell
} from "lucide-react"

const nodeCategories = [
  {
    name:  "Triggers",
    color: "text-blue-400",
    bg:    "bg-blue-500/10",
    border:"border-blue-500/20",
    nodes: [
      { type: "trigger", label: "Manual Trigger",    nodeType: "manual",     icon: MousePointer, description: "Start manually"           },
      { type: "trigger", label: "Schedule",          nodeType: "schedule",   icon: Clock,        description: "Cron based trigger"       },
      { type: "trigger", label: "Webhook",           nodeType: "webhook",    icon: Globe,        description: "HTTP POST trigger"        },
      { type: "trigger", label: "Email Received",    nodeType: "email",      icon: Mail,         description: "Gmail trigger"            },
      { type: "trigger", label: "New Order",         nodeType: "new_order",  icon: ShoppingCart, description: "NexaStore trigger"        },
    ],
  },
  {
    name:  "AI Nodes",
    color: "text-violet-400",
    bg:    "bg-violet-500/10",
    border:"border-violet-500/20",
    nodes: [
      { type: "ai", label: "AI Text",      nodeType: "ai_text",      icon: Sparkles,    description: "Generate text with LLM",    model: "llama-3.3-70b-versatile" },
      { type: "ai", label: "AI Classify",  nodeType: "ai_classify",  icon: Tag,         description: "Classify into categories",  model: "mixtral-8x7b-32768"       },
      { type: "ai", label: "AI Extract",   nodeType: "ai_extract",   icon: Brain,       description: "Extract data from text",    model: "llama-3.3-70b-versatile" },
      { type: "ai", label: "AI Summarize", nodeType: "ai_summarize", icon: FileText,    description: "Summarize long content",    model: "gemini-1.5-flash"         },
      { type: "ai", label: "AI Translate", nodeType: "ai_translate", icon: Languages,   description: "Translate to any language", model: "llama-3.3-70b-versatile" },
      { type: "ai", label: "AI Sentiment", nodeType: "ai_sentiment", icon: MessageSquare,description:"Detect sentiment",         model: "mixtral-8x7b-32768"       },
    ],
  },
  {
    name:  "Google",
    color: "text-green-400",
    bg:    "bg-green-500/10",
    border:"border-green-500/20",
    nodes: [
      { type: "action", label: "Gmail Send",         nodeType: "gmail_send",      icon: Mail,           category: "Google", description: "Send email"          },
      { type: "action", label: "Google Sheets",      nodeType: "google_sheets",   icon: FileSpreadsheet,category: "Google", description: "Read/Write rows"     },
      { type: "action", label: "Google Calendar",    nodeType: "google_calendar", icon: Calendar,       category: "Google", description: "Create event"        },
      { type: "action", label: "YouTube Upload",     nodeType: "youtube_upload",  icon: Youtube,        category: "Google", description: "Upload video"        },
      { type: "action", label: "Google Drive",       nodeType: "google_drive",    icon: Database,       category: "Google", description: "Upload/Read files"   },
      { type: "action", label: "Google Meet",        nodeType: "google_meet",     icon: Calendar,       category: "Google", description: "Schedule meeting"    },
    ],
  },
  // {
  //   name:  "Microsoft",
  //   color: "text-blue-400",
  //   bg:    "bg-blue-500/10",
  //   border:"border-blue-500/20",
  //   nodes: [
  //     { type: "action", label: "Teams Message",  nodeType: "teams_message",  icon: MessageSquare, category: "Microsoft", description: "Post to Teams"    },
  //     { type: "action", label: "Outlook Send",   nodeType: "outlook_send",   icon: Mail,          category: "Microsoft", description: "Send via Outlook" },
  //     { type: "action", label: "OneDrive Upload",nodeType: "onedrive_upload",icon: Database,      category: "Microsoft", description: "Upload to OneDrive"},
  //     { type: "action", label: "Excel Write",    nodeType: "excel_write",    icon: FileSpreadsheet,category:"Microsoft", description: "Update Excel"     },
  //   ],
  // },
  // {
  //   name:  "Communication",
  //   color: "text-purple-400",
  //   bg:    "bg-purple-500/10",
  //   border:"border-purple-500/20",
  //   nodes: [
  //     { type: "action", label: "Slack Post",      nodeType: "slack_post",      icon: MessageSquare, category: "Comms", description: "Post to Slack"     },
  //     { type: "action", label: "WhatsApp",        nodeType: "whatsapp_send",   icon: Phone,         category: "Comms", description: "Send WhatsApp msg" },
  //     { type: "action", label: "SMS Send",        nodeType: "sms_send",        icon: Phone,         category: "Comms", description: "Send SMS via Twilio"},
  //     { type: "action", label: "Telegram",        nodeType: "telegram_send",   icon: Send,          category: "Comms", description: "Send Telegram msg" },
  //     { type: "action", label: "Discord Post",    nodeType: "discord_post",    icon: MessageSquare, category: "Comms", description: "Post to Discord"   },
  //   ],
  // },
  {
  name:  "Communication",
  color: "text-purple-400",
  bg:    "bg-purple-500/10",
  border:"border-purple-500/20",
  nodes: [
    {
      type:        "action",
      label:       "Telegram",
      nodeType:    "telegram_send",
      icon:        Send,
      category:    "Comms",
      description: "Send Telegram message",
    },
    {
      type:        "action",
      label:       "Discord",
      nodeType:    "discord_post",
      icon:        MessageSquare,
      category:    "Comms",
      description: "Post to Discord channel",
    },
  ],
},
  {
    name:  "Logic",
    color: "text-yellow-400",
    bg:    "bg-yellow-500/10",
    border:"border-yellow-500/20",
    nodes: [
      { type: "logic", label: "IF Condition", nodeType: "if_condition", icon: GitBranch,  description: "Branch on condition" },
      { type: "logic", label: "Loop",         nodeType: "loop",         icon: RotateCcw,  description: "Loop over items"    },
      { type: "logic", label: "Wait",         nodeType: "wait",         icon: WaitIcon,   description: "Delay execution"    },
      { type: "logic", label: "Error Handle", nodeType: "error",        icon: AlertCircle,description: "Catch errors"       },
    ],
  },
  {
    name:  "NexaOS",
    color: "text-cyan-400",
    bg:    "bg-cyan-500/10",
    border:"border-cyan-500/20",
    nodes: [
      { type: "action", label: "Create Contact", nodeType: "create_contact", icon: Users,        category: "NexaOS", description: "Add to CRM"       },
      { type: "action", label: "Create Order",   nodeType: "create_order",   icon: ShoppingCart, category: "NexaOS", description: "Add to Store"     },
      { type: "action", label: "Create Invoice", nodeType: "create_invoice", icon: FileText,     category: "NexaOS", description: "Add to Books"     },
      { type: "action", label: "Create Ticket",  nodeType: "create_ticket",  icon: AlertCircle,  category: "NexaOS", description: "Add to Desk"      },
      { type: "action", label: "HTTP Request",   nodeType: "http_request",   icon: Globe,        category: "Data",   description: "Call any REST API"},
      {
  type:        "action",
  label:       "Notification",
  nodeType:    "notification",
  icon:        Bell,           // ← add Bell to lucide imports
  category:    "NexaOS",
  description: "Log a message",
},
    ],
  },
]

let nodeId = 100

export default function FlowSidebar() {
  const { addNode }     = useFlowStore()
  const [search, setSearch]       = useState("")
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  const toggleCategory = (name: string) => {
    setCollapsed((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const onDragStart = (event: React.DragEvent, nodeData: any) => {
    event.dataTransfer.setData("application/nexaflow", JSON.stringify(nodeData))
    event.dataTransfer.effectAllowed = "move"
  }

  const filteredCategories = nodeCategories.map((cat) => ({
    ...cat,
    nodes: cat.nodes.filter(
      (n) =>
        n.label.toLowerCase().includes(search.toLowerCase()) ||
        n.description.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.nodes.length > 0)

  return (
    <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-full overflow-hidden">

      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <p className="text-sm font-bold text-white mb-3">Nodes</p>
        <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2">
          <Search size={13} className="text-gray-500" />
          <input
            type="text"
            placeholder="Search nodes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none w-full"
          />
        </div>
      </div>

      {/* Node List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredCategories.map((category) => (
          <div key={category.name}>

            {/* Category Header */}
            <button
              onClick={() => toggleCategory(category.name)}
              className="flex items-center justify-between w-full px-2 py-1.5 rounded-lg hover:bg-gray-800 transition-colors"
            >
              <span className={`text-xs font-bold uppercase tracking-wider ${category.color}`}>
                {category.name}
              </span>
              {collapsed[category.name]
                ? <ChevronRight size={12} className="text-gray-600" />
                : <ChevronDown  size={12} className="text-gray-600" />
              }
            </button>

            {/* Nodes */}
            {!collapsed[category.name] && (
              <div className="space-y-1 mt-1">
                {category.nodes.map((node) => {
                  const Icon = node.icon
                  return (
                    <div
                      key={node.label}
                      draggable
                      onDragStart={(e) => onDragStart(e, node)}
                      className={`
                        flex items-center gap-2.5 px-3 py-2.5 rounded-xl
                        border cursor-grab active:cursor-grabbing
                        hover:bg-gray-800 transition-all
                        ${category.border} ${category.bg}
                      `}
                    >
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${category.bg}`}>
                        <Icon size={12} className={category.color} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">
                          {node.label}
                        </p>
                        <p className="text-xs text-gray-600 truncate">
                          {node.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>

    </div>
  )
}