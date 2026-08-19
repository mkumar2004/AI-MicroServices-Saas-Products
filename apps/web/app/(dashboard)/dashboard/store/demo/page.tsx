"use client"
import { useState } from "react"
import { useAuth }  from "@/context/AuthContext"
import { Loader2, Package, Check } from "lucide-react"
import toast from "react-hot-toast"

const DEMO_PRODUCTS = [
  { name: "iPhone 15 Pro",           price: 999,  comparePrice: 1099, stock: 50,  category: "Electronics", brand: "Apple",   tags: "phone,apple,flagship"    },
  { name: "MacBook Air M3",          price: 1099, comparePrice: 1299, stock: 30,  category: "Electronics", brand: "Apple",   tags: "laptop,apple,m3"         },
  { name: "AirPods Pro 2",           price: 249,  comparePrice: 279,  stock: 100, category: "Electronics", brand: "Apple",   tags: "earbuds,wireless,anc"    },
  { name: "Samsung Galaxy S24",      price: 799,  comparePrice: 899,  stock: 45,  category: "Electronics", brand: "Samsung", tags: "phone,samsung,android"   },
  { name: "Sony WH-1000XM5",         price: 349,  comparePrice: 399,  stock: 25,  category: "Electronics", brand: "Sony",    tags: "headphones,anc,wireless" },
  { name: "iPad Pro 11 inch",        price: 799,  comparePrice: 899,  stock: 20,  category: "Electronics", brand: "Apple",   tags: "tablet,apple,m4"         },
  { name: "Nike Air Max 270",        price: 150,  comparePrice: 180,  stock: 60,  category: "Fashion",     brand: "Nike",    tags: "shoes,nike,running"      },
  { name: "Levi's 501 Original",     price: 79,   comparePrice: 99,   stock: 80,  category: "Fashion",     brand: "Levi's",  tags: "jeans,denim,classic"     },
  { name: "The Alchemist",           price: 12,   comparePrice: 15,   stock: 200, category: "Books",       brand: "Harper",  tags: "book,fiction,bestseller" },
  { name: "Protein Powder Whey",     price: 49,   comparePrice: 59,   stock: 75,  category: "Sports",      brand: "ON",      tags: "protein,supplement,gym"  },
]

export default function DemoDataPage() {
  const { getToken } = useAuth()
  const [loading,  setLoading]  = useState(false)
  const [done,     setDone]     = useState(false)
  const [progress, setProgress] = useState(0)

  const seedDemo = async () => {
    setLoading(true)
    setProgress(0)
    try {
      const token = await getToken()
      let created = 0

      for (const product of DEMO_PRODUCTS) {
        await fetch("http://localhost:4000/api/store/products", {
          method:  "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify({
            name:        product.name,
            description: `Premium ${product.name} — best in class quality.`,
            price:       product.price,
            comparePrice:product.comparePrice,
            stock:       product.stock,
            category:    product.category,
            brand:       product.brand,
            tags:        product.tags.split(","),
            status:      "active",
          }),
        })
        created++
        setProgress(Math.round((created / DEMO_PRODUCTS.length) * 100))
      }

      toast.success(`${created} demo products created!`)
      setDone(true)
    } catch (error: any) {
      toast.error("Failed: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Demo Store Data</h2>
        <p className="text-gray-400 mt-1">
          Seed your store with sample products to test the storefront
        </p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="font-semibold text-white mb-4">
          Products to be created ({DEMO_PRODUCTS.length})
        </h3>
        <div className="space-y-2 mb-6">
          {DEMO_PRODUCTS.map((p) => (
            <div
              key={p.name}
              className="flex items-center justify-between py-2 border-b border-gray-800"
            >
              <div>
                <p className="text-sm font-medium text-white">{p.name}</p>
                <p className="text-xs text-gray-500">{p.category} · {p.brand}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-white">${p.price}</p>
                <p className="text-xs text-gray-500 line-through">${p.comparePrice}</p>
              </div>
            </div>
          ))}
        </div>

        {loading && (
          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1.5">
              <span>Creating products...</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {done ? (
          <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
            <Check size={20} className="text-green-400" />
            <div>
              <p className="text-sm font-semibold text-green-400">
                Demo products created!
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                Visit your store to see them in action
              </p>
            </div>
          </div>
        ) : (
          <button
            onClick={seedDemo}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
          >
            {loading
              ? <><Loader2 size={16} className="animate-spin" /> Creating...</>
              : <><Package size={16} /> Create Demo Products</>
            }
          </button>
        )}
      </div>
    </div>
  )
}