"use client"
import { useEffect } from "react"
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet"
import "leaflet/dist/leaflet.css"
import { MapPin, ShoppingCart, TrendingUp } from "lucide-react"

// ─── Auto fit map to markers ───────────────
function FitBounds({ locations }: { locations: any[] }) {
  const map = useMap()

  useEffect(() => {
    if (locations.length === 0) return
    const bounds = locations.map((l) => [l.lat, l.lng] as [number, number])
    map.fitBounds(bounds, { padding: [50, 50] })
  }, [locations, map])

  return null
}

interface MapProps {
  locations: any[]
  selected:  any
  onSelect:  (loc: any) => void
}

export default function MapComponent({ locations, selected, onSelect }: MapProps) {

  // ─── Color by order volume ─────────────────
  const getColor = (orders: number) => {
    if (orders >= 80) return "#ef4444" // red — high
    if (orders >= 50) return "#f97316" // orange — medium high
    if (orders >= 30) return "#3b82f6" // blue — medium
    return "#22c55e"                   // green — low
  }

  const getRadius = (orders: number) => {
    if (orders >= 80) return 20
    if (orders >= 50) return 16
    if (orders >= 30) return 12
    return 9
  }

  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      style={{ height: "100%", width: "100%", background: "#111827" }}
      zoomControl={true}
      scrollWheelZoom={true}
    >
      {/* Dark map tiles */}
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
      />

      <FitBounds locations={locations} />

      {locations.map((loc) => (
        <CircleMarker
          key={loc.id}
          center={[loc.lat, loc.lng]}
          radius={getRadius(loc.orders)}
          pathOptions={{
            color:       selected?.id === loc.id ? "#ffffff" : getColor(loc.orders),
            fillColor:   getColor(loc.orders),
            fillOpacity: 0.8,
            weight:      selected?.id === loc.id ? 3 : 1.5,
            opacity:     1,
          }}
          eventHandlers={{
            click: () => onSelect(loc),
          }}
        >
          <Popup className="custom-popup">
            <div
              className="p-0"
              style={{
                background:   "#111827",
                border:       "1px solid #1f2937",
                borderRadius: "12px",
                minWidth:     "200px",
                color:        "#f9fafb",
                fontFamily:   "sans-serif",
              }}
            >
              <div
                style={{
                  background:   "#1f2937",
                  padding:      "12px",
                  borderRadius: "12px 12px 0 0",
                  borderBottom: "1px solid #374151",
                }}
              >
                <p style={{ fontWeight: 700, fontSize: "14px", margin: 0 }}>
                  📍 {loc.city}
                </p>
                <p style={{ color: "#9ca3af", fontSize: "12px", margin: "2px 0 0" }}>
                  {loc.country}
                </p>
              </div>
              <div style={{ padding: "12px" }}>
                <div style={{ display: "flex", gap: "12px", marginBottom: "10px" }}>
                  <div>
                    <p style={{ color: "#9ca3af", fontSize: "11px", margin: 0 }}>
                      Orders
                    </p>
                    <p style={{ fontWeight: 700, fontSize: "18px", margin: "2px 0 0", color: "#f9fafb" }}>
                      {loc.orders}
                    </p>
                  </div>
                  <div>
                    <p style={{ color: "#9ca3af", fontSize: "11px", margin: 0 }}>
                      Revenue
                    </p>
                    <p style={{ fontWeight: 700, fontSize: "18px", margin: "2px 0 0", color: "#22c55e" }}>
                      ${loc.revenue.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    background:   "#1f2937",
                    borderRadius: "8px",
                    padding:      "8px",
                    marginBottom: "8px",
                  }}
                >
                  <p style={{ color: "#9ca3af", fontSize: "11px", margin: "0 0 2px" }}>
                    Top Product
                  </p>
                  <p style={{ fontSize: "12px", fontWeight: 600, margin: 0, color: "#f9fafb" }}>
                    {loc.product}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div
                    style={{
                      width:          "24px",
                      height:         "24px",
                      background:     "#3b82f6",
                      borderRadius:   "50%",
                      display:        "flex",
                      alignItems:     "center",
                      justifyContent: "center",
                      fontSize:       "12px",
                      fontWeight:     700,
                      color:          "#fff",
                    }}
                  >
                    {loc.customer[0]}
                  </div>
                  <p style={{ fontSize: "12px", color: "#9ca3af", margin: 0 }}>
                    {loc.customer}
                  </p>
                </div>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}