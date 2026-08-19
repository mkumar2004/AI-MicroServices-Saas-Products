import Groq from "groq-sdk"
import dotenv from "dotenv"
import path from "path"

dotenv.config()
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") })
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") })
dotenv.config({ path: path.resolve(process.cwd(), ".env") })

const apiKey = process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY || "gsk_dummy_key_for_development"

export const groq = new Groq({
  apiKey,
})

export const MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile"

// ─── SYSTEM PROMPTS PER PRODUCT ───────────
export const getSystemPrompt = (product: string, orgData: any) => {
  const base = `You are NexaAI, an intelligent business assistant 
for ${orgData?.orgName || "a company"} built into NexaOS platform.
You are helpful, concise and professional.
Today's date is ${new Date().toLocaleDateString()}.
Always respond in a clear, structured way.
If asked to perform an action, respond with JSON in this format:
{ "action": "action_name", "params": {} }
Otherwise respond normally as plain text.`

  const productContext: Record<string, string> = {
    store:     `${base}\nYou are currently in NexaStore (E-Commerce). You help with products, orders, inventory and sales.`,
    crm:       `${base}\nYou are currently in NexaCRM. You help with contacts, deals, pipeline and customer relationships.`,
    mail:      `${base}\nYou are currently in NexaMail. You help with emails, drafting, and communication.`,
    desk:      `${base}\nYou are currently in NexaDesk. You help with support tickets, customer issues and live chat.`,
    books:     `${base}\nYou are currently in NexaBooks. You help with invoices, expenses and financial reports.`,
    hr:        `${base}\nYou are currently in NexaHR. You help with employees, leave, attendance and payroll.`,
    dashboard: `${base}\nYou have access to all NexaOS products. Help the user navigate and use the platform.`,
  }

  return productContext[product] || base
}