"use client"
import { useState } from "react"
import {
  Code, Copy, Check,
  Globe, Zap, Package, ShoppingCart,
  ChevronRight, ExternalLink,
  FileCode, Layers,
} from "lucide-react"
import toast from "react-hot-toast"

function CodeBlock({ code, language = "bash" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    toast.success("Copied!")
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative bg-gray-950 border border-gray-800 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800">
        <span className="text-xs text-gray-500 font-mono">{language}</span>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors"
        >
          {copied
            ? <Check size={12} className="text-green-400" />
            : <Copy size={12} />
          }
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="p-4 text-sm text-gray-300 overflow-x-auto font-mono leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-white border-b border-gray-800 pb-3">
        {title}
      </h3>
      {children}
    </div>
  )
}

function Endpoint({ method, path, desc }: { method: string; path: string; desc: string }) {
  const colors: Record<string, string> = {
    GET:    "bg-green-500/10 text-green-400 border-green-500/20",
    POST:   "bg-blue-500/10 text-blue-400 border-blue-500/20",
    PUT:    "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    DELETE: "bg-red-500/10 text-red-400 border-red-500/20",
  }
  return (
    <div className="flex items-start gap-3 p-4 bg-gray-900 border border-gray-800 rounded-xl">
      <span className={`px-2 py-1 text-xs font-bold rounded-lg border shrink-0 ${colors[method]}`}>
        {method}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-mono text-sm text-white">{path}</p>
        <p className="text-xs text-gray-500 mt-1">{desc}</p>
      </div>
    </div>
  )
}

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState("quickstart")

  const sections = [
    { id: "quickstart", label: "Quick Start",   icon: Zap         },
    { id: "widget",     label: "Embed Widget",  icon: Layers      },
    { id: "products",   label: "Products API",  icon: Package     },
    { id: "orders",     label: "Orders API",    icon: ShoppingCart},
    { id: "stock",      label: "Stock API",     icon: FileCode    },
    { id: "webhooks",   label: "Webhooks",      icon: Globe       },
    { id: "examples",   label: "Code Examples", icon: Code        },
  ]

  return (
    <div className="flex gap-8 max-w-6xl">

      {/* Sidebar */}
      <div className="w-56 shrink-0">
        <div className="sticky top-6 space-y-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Documentation
          </p>
          {sections.map((s) => {
            const Icon = s.icon
            return (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors text-left ${
                  activeSection === s.id
                    ? "bg-blue-600 text-white"
                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
              >
                <Icon size={14} />
                {s.label}
              </button>
            )
          })}
          <div className="pt-4 border-t border-gray-800 mt-4">
            <a
              href="/store/techmart"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-3 py-2 text-sm text-violet-400 hover:text-violet-300 transition-colors"
            >
              <ExternalLink size={14} />
              Demo Store
            </a>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 space-y-10">

        {/* QUICK START */}
        {activeSection === "quickstart" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Quick Start</h2>
              <p className="text-gray-400">
                Get your NexaStore up and running in under 5 minutes.
              </p>
            </div>

            <Section title="1. Create Your Store">
              <p className="text-sm text-gray-400">
                Use the Store Builder to create your store. Each store gets a unique URL.
              </p>
              <a
                href="/dashboard/store/builder"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
              >
                <Zap size={14} />
                Open Store Builder
              </a>
            </Section>

            <Section title="2. Add Products">
              <p className="text-sm text-gray-400">Add products manually or use the API.</p>
              <CodeBlock language="bash" code={
`curl -X POST http://localhost:4002/api/store/products \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "iPhone 15 Pro",
    "price": 999,
    "stock": 50,
    "category": "Electronics"
  }'`
              } />
            </Section>

            <Section title="3. Share Your Store">
              <p className="text-sm text-gray-400">Your store is instantly live at a public URL.</p>
              <CodeBlock language="text" code={
`Your store URL:
http://localhost:3000/store/YOUR_STORE_SLUG

Example:
http://localhost:3000/store/techmart`
              } />
            </Section>

            <Section title="4. Embed Anywhere">
              <p className="text-sm text-gray-400">Embed your store in any website with one line of code.</p>
              <CodeBlock language="html" code={
`<div id="nexastore-widget"></div>
<script src="http://localhost:3000/widget.js"
  data-store="techmart"
  data-theme="dark"
  data-color="#3b82f6">
</script>`
              } />
            </Section>
          </div>
        )}

        {/* WIDGET */}
        {activeSection === "widget" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Embed Widget</h2>
              <p className="text-gray-400">
                Embed your NexaStore in any website — React, Vue, plain HTML, WordPress.
              </p>
            </div>

            <Section title="HTML Embed">
              <CodeBlock language="html" code={
`<!DOCTYPE html>
<html>
<body>
  <div id="nexastore-widget"></div>
  <script
    src="http://localhost:3000/widget.js"
    data-store="techmart"
    data-theme="dark"
    data-color="#3b82f6"
    data-limit="12">
  </script>
</body>
</html>`
              } />
            </Section>

            <Section title="React Component">
              <CodeBlock language="javascript" code={
`import { useEffect } from 'react'

export default function MyPage() {
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'http://localhost:3000/widget.js'
    script.setAttribute('data-store', 'techmart')
    script.setAttribute('data-theme', 'dark')
    script.setAttribute('data-color', '#3b82f6')
    document.getElementById('nexastore').appendChild(script)
  }, [])

  return (
    <div>
      <h1>My App</h1>
      <div id="nexastore" />
    </div>
  )
}`
              } />
            </Section>

            <Section title="Widget Options">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      {["Option", "Type", "Default", "Description"].map((h) => (
                        <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 pr-4">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {[
                      { opt: "data-store",    type: "string", def: "required", desc: "Your store slug"        },
                      { opt: "data-theme",    type: "string", def: "dark",     desc: "dark, light, minimal"   },
                      { opt: "data-color",    type: "string", def: "#3b82f6",  desc: "Primary accent color"   },
                      { opt: "data-limit",    type: "number", def: "12",       desc: "Max products to show"   },
                      { opt: "data-category", type: "string", def: "all",      desc: "Filter by category"     },
                      { opt: "data-layout",   type: "string", def: "grid",     desc: "grid or list"           },
                      { opt: "data-currency", type: "string", def: "USD",      desc: "Currency symbol"        },
                    ].map((row) => (
                      <tr key={row.opt}>
                        <td className="py-3 pr-4 font-mono text-blue-400 text-xs">{row.opt}</td>
                        <td className="py-3 pr-4 text-gray-400 text-xs">{row.type}</td>
                        <td className="py-3 pr-4 font-mono text-green-400 text-xs">{row.def}</td>
                        <td className="py-3 text-gray-400 text-xs">{row.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>

            <Section title="iframe Embed">
              <CodeBlock language="html" code={
`<iframe
  src="http://localhost:3000/store/techmart"
  width="100%"
  height="800px"
  frameborder="0"
  style="border-radius: 16px;"
  title="TechMart Store">
</iframe>`
              } />
            </Section>
          </div>
        )}

        {/* PRODUCTS API */}
        {activeSection === "products" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Products API</h2>
              <p className="text-gray-400">
                {"Base URL: "}
                <code className="text-blue-400 font-mono bg-gray-800 px-2 py-0.5 rounded">
                  http://localhost:4002/api/store
                </code>
              </p>
            </div>

            <Section title="Endpoints">
              <div className="space-y-3">
                <Endpoint method="GET"    path="/products"                            desc="Get all products (requires auth)"             />
                <Endpoint method="GET"    path="/products/public?storeSlug=techmart"  desc="Get public products — no auth needed"         />
                <Endpoint method="GET"    path="/products/:id"                        desc="Get single product"                           />
                <Endpoint method="POST"   path="/products"                            desc="Create new product"                           />
                <Endpoint method="PUT"    path="/products/:id"                        desc="Update product"                               />
                <Endpoint method="DELETE" path="/products/:id"                        desc="Delete product"                               />
              </div>
            </Section>

            <Section title="Create Product">
              <CodeBlock language="bash" code={
`curl -X POST http://localhost:4002/api/store/products \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name":         "iPhone 15 Pro",
    "description":  "Latest Apple flagship",
    "price":        999,
    "comparePrice": 1099,
    "stock":        50,
    "category":     "Electronics",
    "brand":        "Apple",
    "tags":         ["phone", "apple", "5g"],
    "status":       "active"
  }'`
              } />
            </Section>

            <Section title="Response Format">
              <CodeBlock language="json" code={
`{
  "success": true,
  "data": {
    "id":           "abc123",
    "name":         "iPhone 15 Pro",
    "price":        999,
    "comparePrice": 1099,
    "stock":        50,
    "category":     "Electronics",
    "status":       "active",
    "createdAt":    "2026-03-28T00:00:00.000Z"
  }
}`
              } />
            </Section>

            <Section title="Get Public Products">
              <CodeBlock language="javascript" code={
`// No authentication needed
const response = await fetch(
  'http://localhost:4002/api/store/products/public?storeSlug=techmart'
)
const { data: products } = await response.json()

products.forEach(product => {
  console.log(product.name, product.price)
})`
              } />
            </Section>
          </div>
        )}

        {/* ORDERS API */}
        {activeSection === "orders" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Orders API</h2>
              <p className="text-gray-400">Manage customer orders and payment flow.</p>
            </div>

            <Section title="Endpoints">
              <div className="space-y-3">
                <Endpoint method="GET"  path="/payment/orders"            desc="Get all orders"                 />
                <Endpoint method="GET"  path="/payment/orders/:id"        desc="Get single order"               />
                <Endpoint method="POST" path="/payment/checkout"          desc="Create order after payment"     />
                <Endpoint method="POST" path="/payment/simulate"          desc="Simulate payment processing"    />
                <Endpoint method="PUT"  path="/payment/orders/:id/status" desc="Update order status"            />
              </div>
            </Section>

            <Section title="Create Order">
              <CodeBlock language="bash" code={
`curl -X POST http://localhost:4002/api/store/payment/checkout \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "items": [
      { "productId": "abc123", "name": "iPhone 15 Pro", "price": 999, "quantity": 1 }
    ],
    "customer": { "name": "John", "email": "john@example.com", "phone": "+91 98765" },
    "paymentMethod": "card",
    "paymentType":   "online",
    "subtotal": 999,
    "tax":      179.82,
    "shipping": 0,
    "total":    1178.82
  }'`
              } />
            </Section>

            <Section title="Order Status Values">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { status: "pending",    color: "text-yellow-400", desc: "Awaiting payment"       },
                  { status: "confirmed",  color: "text-blue-400",   desc: "Payment confirmed"      },
                  { status: "processing", color: "text-purple-400", desc: "Being prepared"         },
                  { status: "shipped",    color: "text-cyan-400",   desc: "Dispatched to customer" },
                  { status: "delivered",  color: "text-green-400",  desc: "Delivered successfully" },
                  { status: "cancelled",  color: "text-red-400",    desc: "Order cancelled"        },
                ].map((s) => (
                  <div key={s.status} className="p-3 bg-gray-900 border border-gray-800 rounded-xl">
                    <p className={`font-mono text-sm font-bold ${s.color}`}>{s.status}</p>
                    <p className="text-xs text-gray-500 mt-1">{s.desc}</p>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}

        {/* STOCK API */}
        {activeSection === "stock" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Stock API</h2>
              <p className="text-gray-400">Monitor and manage product inventory.</p>
            </div>

            <Section title="Endpoints">
              <div className="space-y-3">
                <Endpoint method="GET"  path="/stock"                desc="Get all products with stock"     />
                <Endpoint method="GET"  path="/stock/stats"          desc="Get inventory statistics"        />
                <Endpoint method="GET"  path="/stock/low"            desc="Get low stock products"          />
                <Endpoint method="GET"  path="/stock/logs"           desc="Get stock change history"        />
                <Endpoint method="PUT"  path="/stock/:id"            desc="Update product stock"            />
                <Endpoint method="POST" path="/stock/bulk-update"    desc="Update multiple products"        />
                <Endpoint method="POST" path="/stock/report/monthly" desc="Send monthly report email"       />
                <Endpoint method="POST" path="/stock/alert/test"     desc="Send test alert email"           />
              </div>
            </Section>

            <Section title="Update Stock">
              <CodeBlock language="bash" code={
`curl -X PUT http://localhost:4002/api/store/stock/PRODUCT_ID \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{ "stock": 100, "reason": "Restocked from supplier" }'

# Response:
# { "success": true, "data": { "oldStock": 25, "newStock": 100, "difference": 75 } }`
              } />
            </Section>

            <Section title="Bulk Update">
              <CodeBlock language="javascript" code={
`const res = await fetch(
  'http://localhost:4002/api/store/stock/bulk-update',
  {
    method:  'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer YOUR_TOKEN' },
    body: JSON.stringify({
      updates: [
        { productId: 'abc123', stock: 100, reason: 'Restock'  },
        { productId: 'def456', stock: 50,  reason: 'Restock'  },
        { productId: 'ghi789', stock: 0,   reason: 'Sold out' },
      ]
    })
  }
)
const data = await res.json()`
              } />
            </Section>
          </div>
        )}

        {/* WEBHOOKS */}
        {activeSection === "webhooks" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Webhooks</h2>
              <p className="text-gray-400">
                Get real-time notifications when events happen in your store.
              </p>
            </div>

            <Section title="Available Events">
              <div className="space-y-3">
                {[
                  { event: "order.created",   desc: "New order placed"               },
                  { event: "order.updated",   desc: "Order status changed"           },
                  { event: "stock.low",       desc: "Product stock below 10 units"   },
                  { event: "stock.out",       desc: "Product is out of stock"        },
                  { event: "product.created", desc: "New product added"              },
                  { event: "payment.success", desc: "Payment processed successfully" },
                  { event: "payment.failed",  desc: "Payment failed"                 },
                ].map((e) => (
                  <div key={e.event} className="flex items-center gap-3 p-3 bg-gray-900 border border-gray-800 rounded-xl">
                    <span className="font-mono text-sm text-violet-400">{e.event}</span>
                    <span className="text-sm text-gray-500 ml-auto">{e.desc}</span>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Webhook Payload">
              <CodeBlock language="json" code={
`{
  "event":     "order.created",
  "timestamp": "2026-03-28T12:00:00.000Z",
  "data": {
    "orderId":  "ORD-12345678",
    "customer": { "name": "John", "email": "john@example.com" },
    "total":    1178.82,
    "status":   "confirmed"
  }
}`
              } />
            </Section>

            <Section title="Handle Webhooks">
              <CodeBlock language="javascript" code={
`const express = require('express')
const app     = express()

app.post('/my-webhook', express.json(), (req, res) => {
  const { event, data } = req.body

  switch (event) {
    case 'order.created':
      console.log('New order:', data.orderId)
      break
    case 'stock.low':
      console.log('Low stock for:', data.productId)
      break
    case 'payment.success':
      console.log('Payment received:', data.total)
      break
  }

  res.json({ received: true })
})

app.listen(3001)`
              } />
            </Section>

            <Section title="NexaFlow Integration">
              <p className="text-sm text-gray-400 mb-3">
                Use NexaFlow to automate responses — no code needed.
              </p>
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-3">
                {[
                  { trigger: "New Order",    action: "Send Gmail + Add to CRM"       },
                  { trigger: "Low Stock",    action: "Alert on Telegram + Email"      },
                  { trigger: "Payment Done", action: "Log to Sheets + Discord alert"  },
                  { trigger: "New Customer", action: "Add to NexaCRM + Welcome email" },
                ].map((flow) => (
                  <div key={flow.trigger} className="flex items-center gap-3">
                    <span className="px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium rounded-lg">
                      {flow.trigger}
                    </span>
                    <ChevronRight size={14} className="text-gray-600" />
                    <span className="text-sm text-gray-400">{flow.action}</span>
                  </div>
                ))}
                <a
                  href="/dashboard/flow/editor"
                  className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 transition-colors pt-2"
                >
                  <Zap size={14} />
                  Open NexaFlow Editor
                </a>
              </div>
            </Section>
          </div>
        )}

        {/* CODE EXAMPLES */}
        {activeSection === "examples" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Code Examples</h2>
              <p className="text-gray-400">Copy-paste ready examples for common use cases.</p>
            </div>

            <Section title="Fetch Products — JavaScript">
              <CodeBlock language="javascript" code={
`async function getProducts(storeSlug) {
  const res = await fetch(
    'http://localhost:4002/api/store/products/public?storeSlug=' + storeSlug
  )
  const { data } = await res.json()
  return data
}

const products = await getProducts('techmart')
const electronics = products.filter(p => p.category === 'Electronics')
const byPrice     = products.sort((a, b) => a.price - b.price)`
              } />
            </Section>

            <Section title="Add to Cart — React Hook">
              <CodeBlock language="javascript" code={
`import { useState } from 'react'

export function useCart() {
  const [cart, setCart] = useState([])

  const addToCart = (product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id)
      if (existing) {
        return prev.map(i =>
          i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        )
      }
      return [...prev, { ...product, quantity }]
    })
  }

  const removeFromCart = (productId) =>
    setCart(prev => prev.filter(i => i.id !== productId))

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return { cart, addToCart, removeFromCart, total }
}`
              } />
            </Section>

            <Section title="Stock Monitor — Node.js">
              <CodeBlock language="javascript" code={
`const cron = require('node-cron')

cron.schedule('0 * * * *', async () => {
  const res = await fetch(
    'http://localhost:4002/api/store/stock/low',
    { headers: { 'Authorization': 'Bearer YOUR_TOKEN' } }
  )
  const { data: lowStock } = await res.json()

  if (lowStock.length > 0) {
    await fetch('http://localhost:4002/api/store/stock/alert/test', {
      method:  'POST',
      headers: { 'Authorization': 'Bearer YOUR_TOKEN', 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email: 'admin@example.com' })
    })
  }
})`
              } />
            </Section>

            <Section title="Full Store — Next.js">
              <CodeBlock language="javascript" code={
`import { useEffect, useState } from 'react'

export default function ShopPage() {
  const [products, setProducts] = useState([])
  const [cart,     setCart]     = useState([])

  useEffect(() => {
    fetch('http://localhost:4002/api/store/products/public?storeSlug=mk')
      .then(r => r.json())
      .then(({ data }) => setProducts(data))
  }, [])

  const checkout = async () => {
    const res = await fetch('http://localhost:4002/api/store/payment/checkout', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items:         cart,
        customer:      { name: 'Customer', email: 'c@example.com' },
        paymentMethod: 'cod',
        paymentType:   'cod',
        total:         cart.reduce((s, i) => s + i.price, 0),
        subtotal:      cart.reduce((s, i) => s + i.price, 0),
        tax:           0,
        shipping:      0,
      })
    })
    const { data: order } = await res.json()
    alert('Order ' + order.orderNumber + ' placed!')
  }

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {products.map(product => (
          <div key={product.id} style={{ border: '1px solid #333', borderRadius: 12, padding: 16 }}>
            <h3>{product.name}</h3>
            <p>{product.price}</p>
            <button onClick={() => setCart(c => [...c, product])}>Add to Cart</button>
          </div>
        ))}
      </div>
      <button onClick={checkout}>Checkout ({cart.length} items)</button>
    </div>
  )
}`
              } />
            </Section>
          </div>
        )}

      </div>
    </div>
  )
}