"use client"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { Plus, Pencil, Trash2, Package } from "lucide-react"
import toast from "react-hot-toast"

interface Product {
  id:       string
  name:     string
  price:    number
  stock:    number
  category: string
  status:   string
}

export default function ProductsPage() {
  const { getToken } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [loading,  setLoading]  = useState(true)

  const fetchProducts = async () => {
    try {
      const token = await getToken()
      const res   = await fetch("http://localhost:4002/api/store/products", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setProducts(data.data)
    } catch {
      toast.error("Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product?")) return
    try {
      const token = await getToken()
      await fetch(`http://localhost:4002/api/store/products/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success("Product deleted")
      fetchProducts()
    } catch {
      toast.error("Failed to delete product")
    }
  }

  useEffect(() => { fetchProducts() }, [])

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
          <h2 className="text-2xl font-bold text-white">Products</h2>
          <p className="text-gray-400 mt-1">{products.length} products total</p>
        </div>
        <Link
          href="/dashboard/store/products/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      {/* Empty state */}
      {products.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-16 text-center">
          <Package size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No products yet</p>
          <p className="text-gray-600 text-sm mt-1">Add your first product to get started</p>
          <Link
            href="/dashboard/store/products/create"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={14} />
            Add Product
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Product</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Category</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Price</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Stock</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-white">{product.name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-400 text-sm">{product.category}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-white font-medium">${product.price}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className={`text-sm font-medium ${product.stock < 10 ? "text-red-400" : "text-green-400"}`}>
                      {product.stock}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      product.status === "active"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-gray-700 text-gray-400"
                    }`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => deleteProduct(product.id)}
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