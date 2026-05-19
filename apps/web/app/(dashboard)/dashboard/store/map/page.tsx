"use client"
import { useEffect, useState } from "react"
import { useAuth }             from "@/context/AuthContext"
import dynamic                 from "next/dynamic"
import {
  MapPin, Package, TrendingUp,
  Users, ShoppingCart, Filter,
  RefreshCw,
} from "lucide-react"
import toast from "react-hot-toast"

// ─── Dynamic import — no SSR ───────────────
const MapComponent = dynamic(
  () => import("@/components/store/MapComponent"),
  { ssr: false, loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-900 rounded-2xl">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-gray-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-400 text-sm">Loading map...</p>
      </div>
    </div>
  )}
)

// ─── Sample location data ──────────────────
// In production this comes from real orders
const generateSampleLocations = () => [
  // India
  { id: "1", lat: 28.6139, lng: 77.2090,  city: "New Delhi",   country: "India",       orders: 45, revenue: 12500, product: "iPhone 15 Pro",     customer: "Raj Kumar"    },
  { id: "2", lat: 19.0760, lng: 72.8777,  city: "Mumbai",      country: "India",       orders: 38, revenue: 9800,  product: "Samsung Galaxy S24", customer: "Priya Shah"   },
  { id: "3", lat: 12.9716, lng: 77.5946,  city: "Bangalore",   country: "India",       orders: 52, revenue: 15200, product: "MacBook Pro",        customer: "Arjun Nair"   },
  { id: "4", lat: 13.0827, lng: 80.2707,  city: "Chennai",     country: "India",       orders: 29, revenue: 7600,  product: "AirPods Pro",        customer: "Meera Iyer"   },
  { id: "5", lat: 22.5726, lng: 88.3639,  city: "Kolkata",     country: "India",       orders: 21, revenue: 5400,  product: "iPad Air",           customer: "Sourav Das"   },
  { id: "6", lat: 17.3850, lng: 78.4867,  city: "Hyderabad",   country: "India",       orders: 33, revenue: 8900,  product: "Sony WH-1000XM5",   customer: "Lakshmi Rao"  },
  // USA
  { id: "7", lat: 40.7128, lng: -74.0060, city: "New York",    country: "USA",         orders: 89, revenue: 45600, product: "iPhone 15 Pro",     customer: "John Smith"   },
  { id: "8", lat: 34.0522, lng: -118.2437,city: "Los Angeles", country: "USA",         orders: 67, revenue: 34200, product: "MacBook Pro",        customer: "Sarah Johnson"},
  { id: "9", lat: 37.7749, lng: -122.4194,city: "San Francisco",country:"USA",         orders: 94, revenue: 52100, product: "Apple Watch Ultra",  customer: "Mike Chen"    },
  // UK
  { id: "10",lat: 51.5074, lng: -0.1278,  city: "London",      country: "UK",          orders: 56, revenue: 28900, product: "Samsung Galaxy S24", customer: "Emma Wilson"  },
  // UAE
  { id: "11",lat: 25.2048, lng: 55.2708,  city: "Dubai",       country: "UAE",         orders: 43, revenue: 22400, product: "MacBook Air",        customer: "Ahmed Hassan" },
  // Singapore
  { id: "12",lat: 1.3521,  lng: 103.8198, city: "Singapore",   country: "Singapore",   orders: 31, revenue: 16700, product: "iPhone 15",          customer: "Li Wei"       },
  // Australia
  { id: "13",lat: -33.8688,lng: 151.2093, city: "Sydney",      country: "Australia",   orders: 28, revenue: 14300, product: "AirPods Max",        customer: "Tom Brown"    },
  // Germany
  { id: "14",lat: 52.5200, lng: 13.4050,  city: "Berlin",      country: "Germany",     orders: 19, revenue: 9800,  product: "iPad Pro",           customer: "Hans Mueller" },
  // Japan
  { id: "15",lat: 35.6762, lng: 139.6503, city: "Tokyo",       country: "Japan",       orders: 37, revenue: 19200, product: "Sony WH-1000XM5",   customer: "Yuki Tanaka"  },
]

export default function StoreMapPage() {
  const { getToken }    = useAuth()
  const [locations,     setLocations]     = useState(generateSampleLocations())
  const [selected,      setSelected]      = useState<any>(null)
  const [filter,        setFilter]        = useState("all")
  const [loading,       setLoading]       = useState(false)
  const [realOrders,    setRealOrders]    = useState<any[]>([])

  // ─── Load real orders ──────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken()
        const res   = await fetch("http://localhost:4002/api/store/orders", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data.success && data.data.length > 0) {
          setRealOrders(data.data)
        }
      } catch {}
    }
    load()
  }, [])

  // ─── Stats ─────────────────────────────────
  const totalOrders   = locations.reduce((s, l) => s + l.orders, 0)
  const totalRevenue  = locations.reduce((s, l) => s + l.revenue, 0)
  const totalCountries = new Set(locations.map((l) => l.country)).size
  const topLocation   = [...locations].sort((a, b) => b.revenue - a.revenue)[0]

  const filteredLocations = filter === "all"
    ? locations
    : locations.filter((l) => l.country === filter)

  const countries = ["all", ...new Set(locations.map((l) => l.country))]

  return (
    <div className="space-y-6 h-full">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Product Map</h2>
          <p className="text-gray-400 mt-1">
            See where your products are selling worldwide
          </p>
        </div>
        <button
          onClick={() => {
            setLoading(true)
            setTimeout(() => {
              setLocations(generateSampleLocations())
              setLoading(false)
              toast.success("Map refreshed!")
            }, 1000)
          }}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-sm transition-colors"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Orders",
            value: totalOrders.toLocaleString(),
            icon:  ShoppingCart,
            color: "text-blue-400",
            bg:    "bg-blue-500/10",
          },
          {
            label: "Total Revenue",
            value: `$${(totalRevenue / 1000).toFixed(1)}k`,
            icon:  TrendingUp,
            color: "text-green-400",
            bg:    "bg-green-500/10",
          },
          {
            label: "Countries",
            value: totalCountries.toString(),
            icon:  MapPin,
            color: "text-purple-400",
            bg:    "bg-purple-500/10",
          },
          {
            label: "Top Location",
            value: topLocation?.city || "—",
            icon:  Users,
            color: "text-yellow-400",
            bg:    "bg-yellow-500/10",
          },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-4"
            >
              <div className={`w-8 h-8 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={15} className={stat.color} />
              </div>
              <p className="text-xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter size={14} className="text-gray-500" />
        {countries.map((country) => (
          <button
            key={country}
            onClick={() => setFilter(country)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors capitalize ${
              filter === country
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            {country === "all" ? "🌍 All Countries" : country}
          </button>
        ))}
      </div>

      {/* Map + Sidebar */}
      <div className="flex gap-6" style={{ height: "500px" }}>

        {/* Map */}
        <div className="flex-1 rounded-2xl overflow-hidden border border-gray-800">
          <MapComponent
            locations={filteredLocations}
            selected={selected}
            onSelect={setSelected}
          />
        </div>

        {/* Location Details Sidebar */}
        <div className="w-72 bg-gray-900 border border-gray-800 rounded-2xl flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-800">
            <p className="font-semibold text-white text-sm">
              {selected ? selected.city : "Click a location"}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {selected ? selected.country : "to see details"}
            </p>
          </div>

          {selected ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Location stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-800 rounded-xl p-3">
                  <p className="text-lg font-bold text-white">{selected.orders}</p>
                  <p className="text-xs text-gray-500">Orders</p>
                </div>
                <div className="bg-gray-800 rounded-xl p-3">
                  <p className="text-lg font-bold text-green-400">
                    ${selected.revenue.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">Revenue</p>
                </div>
              </div>

              {/* Top product */}
              <div className="bg-gray-800 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">Top Product</p>
                <p className="text-sm font-medium text-white">
                  {selected.product}
                </p>
              </div>

              {/* Last customer */}
              <div className="bg-gray-800 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">Last Customer</p>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {selected.customer[0]}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-white">
                    {selected.customer}
                  </p>
                </div>
              </div>

              {/* Revenue bar */}
              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                  <span>Revenue share</span>
                  <span>
                    {Math.round((selected.revenue / totalRevenue) * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{
                      width: `${Math.round((selected.revenue / totalRevenue) * 100)}%`
                    }}
                  />
                </div>
              </div>

              {/* Map pin indicator */}
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <MapPin size={12} className="text-blue-400" />
                {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <MapPin size={32} className="text-gray-700 mb-3" />
              <p className="text-sm text-gray-500">
                Click any dot on the map to see location details
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Location Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h3 className="font-semibold text-white">All Locations</h3>
          <p className="text-xs text-gray-500">
            {filteredLocations.length} locations
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                {["City", "Country", "Orders", "Revenue", "Top Product", "Last Customer"].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredLocations
                .sort((a, b) => b.revenue - a.revenue)
                .map((loc) => (
                  <tr
                    key={loc.id}
                    onClick={() => setSelected(loc)}
                    className={`hover:bg-gray-800/50 transition-colors cursor-pointer ${
                      selected?.id === loc.id ? "bg-blue-500/5" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <p className="text-sm font-medium text-white">{loc.city}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-400">{loc.country}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-white">{loc.orders}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-green-400">
                        ${loc.revenue.toLocaleString()}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-400 truncate max-w-32">
                        {loc.product}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">
                            {loc.customer[0]}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400">{loc.customer}</p>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}