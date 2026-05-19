"use client"
import { useState }  from "react"
import { useRouter } from "next/navigation"
import { useAuth }   from "@/context/AuthContext"
import { useAudio }  from "@/hooks/useAudio"
import {
  CreditCard, Smartphone, Banknote,
  ShoppingBag, ChevronRight, Lock,
  Check, Loader2, ArrowLeft, X,
  Plus, Minus, Package,
  Volume2, VolumeX,
} from "lucide-react"
import toast from "react-hot-toast"

const SAMPLE_ITEMS = [
  { id: "1", productId: "p1", name: "iPhone 15 Pro",   price: 999, quantity: 1, image: "" },
  { id: "2", productId: "p2", name: "AirPods Pro",      price: 249, quantity: 2, image: "" },
  { id: "3", productId: "p3", name: "MagSafe Charger",  price: 39,  quantity: 1, image: "" },
]

type PaymentMethod = "card" | "upi" | "cod" | "netbanking"
type Step          = "cart" | "address" | "payment" | "processing" | "success"

export default function CheckoutPage() {
  const router       = useRouter()
  const { getToken } = useAuth()
  const { enabled: audioEnabled, toggle: toggleAudio, play } = useAudio()

  const [step,          setStep]          = useState<Step>("cart")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card")
  const [loading,       setLoading]       = useState(false)
  const [order,         setOrder]         = useState<any>(null)
  const [items,         setItems]         = useState(SAMPLE_ITEMS)

  const [address, setAddress] = useState({
    name:    "",
    phone:   "",
    email:   "",
    line1:   "",
    line2:   "",
    city:    "",
    state:   "",
    zip:     "",
    country: "India",
  })

  const [card, setCard] = useState({
    number: "",
    name:   "",
    expiry: "",
    cvv:    "",
  })

  const [upiId, setUpiId] = useState("")
  const [bank,  setBank]  = useState("")

  // ─── Calculations ──────────────────────────
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const tax      = Math.round(subtotal * 0.18 * 100) / 100
  const shipping = subtotal > 500 ? 0 : 9.99
  const total    = subtotal + tax + shipping

  const updateQty = (id: string, delta: number) => {
    if (delta > 0) play.quantityUp()
    else           play.quantityDown()
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    )
  }

  const removeItem = (id: string) => {
    play.removeFromCart()
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const formatCard = (val: string) =>
    val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim()

  const formatExpiry = (val: string) =>
    val.replace(/\D/g, "").slice(0, 4).replace(/(.{2})/, "$1/")

  // ─── Process payment ───────────────────────
  const processPayment = async () => {
    play.click()
    setStep("processing")
    setLoading(true)
    play.processing()

    try {
      const token = await getToken()

      const payRes = await fetch(
        "http://localhost:4002/api/store/payment/simulate",
        {
          method:  "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: total,
            method: paymentMethod,
            upiId:  paymentMethod === "upi" ? upiId : undefined,
          }),
        }
      )

      const payData = await payRes.json()
      if (!payData.success) {
        play.failed()
        throw new Error(payData.error)
      }

      const orderRes = await fetch(
        "http://localhost:4002/api/store/payment/checkout",
        {
          method:  "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify({
            items: items.map((i) => ({
              productId: i.productId,
              name:      i.name,
              price:     i.price,
              quantity:  i.quantity,
            })),
            customer: {
              name:  address.name,
              email: address.email,
              phone: address.phone,
            },
            paymentMethod,
            paymentType: "online",
            address,
            subtotal,
            tax,
            shipping,
            total,
            cardLast4: paymentMethod === "card"
              ? card.number.replace(/\s/g, "").slice(-4)
              : null,
            upiId: paymentMethod === "upi" ? upiId : null,
          }),
        }
      )

      const orderData = await orderRes.json()
      if (!orderData.success) {
        play.failed()
        throw new Error(orderData.error)
      }

      play.success()
      setOrder(orderData.data)
      setStep("success")
    } catch (error: any) {
      play.failed()
      toast.error(error.message || "Payment failed")
      setStep("payment")
    } finally {
      setLoading(false)
    }
  }

  // ─── Steps ─────────────────────────────────
  const STEPS = [
    { id: "cart",    label: "Cart"    },
    { id: "address", label: "Address" },
    { id: "payment", label: "Payment" },
  ]
  const stepIndex = STEPS.findIndex((s) => s.id === step)

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">

      {/* Header */}
      {step !== "success" && step !== "processing" && (
        <>
          <div className="flex items-center gap-4">
            <button
              onClick={() => { play.click(); router.back() }}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <h2 className="text-2xl font-bold text-white">Checkout</h2>

            {/* Audio toggle */}
            <button
              onClick={toggleAudio}
              className={`ml-auto flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors border ${
                audioEnabled
                  ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                  : "bg-gray-800 text-gray-500 border-gray-700"
              }`}
            >
              {audioEnabled
                ? <><Volume2 size={13} /> Sound On</>
                : <><VolumeX size={13} /> Sound Off</>
              }
            </button>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-0">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center flex-1">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  s.id === step
                    ? "bg-blue-600 text-white"
                    : i < stepIndex
                    ? "text-green-400"
                    : "text-gray-600"
                }`}>
                  {i < stepIndex
                    ? <Check size={14} />
                    : <span className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center text-xs">
                        {i + 1}
                      </span>
                  }
                  {s.label}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-px mx-2 ${
                    i < stepIndex ? "bg-green-500/30" : "bg-gray-800"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── MAIN ────────────────────────── */}
        <div className="lg:col-span-2">

          {/* ═══ CART ════════════════════════ */}
          {step === "cart" && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-gray-800">
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <ShoppingBag size={18} className="text-blue-400" />
                  Cart ({items.length} items)
                </h3>
              </div>

              <div className="divide-y divide-gray-800">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 p-5">
                    <div className="w-14 h-14 bg-gray-800 rounded-xl flex items-center justify-center">
                      {item.image
                        ? <img src={item.image} className="w-full h-full object-cover rounded-xl" alt={item.name} />
                        : <Package size={20} className="text-gray-600" />
                      }
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-white">{item.name}</p>
                      <p className="text-sm text-gray-400">${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item.id, -1)}
                        className="w-7 h-7 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg flex items-center justify-center transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center text-white font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQty(item.id, 1)}
                        className="w-7 h-7 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg flex items-center justify-center transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <p className="w-20 text-right font-bold text-white">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1.5 text-gray-600 hover:text-red-400 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-5 border-t border-gray-800">
                <button
                  onClick={() => {
                    if (items.length === 0) return
                    play.stepComplete()
                    setStep("address")
                  }}
                  disabled={items.length === 0}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
                >
                  Continue to Address
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* ═══ ADDRESS ═════════════════════ */}
          {step === "address" && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
              <h3 className="font-semibold text-white">Delivery Address</h3>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Full Name *",      field: "name",    placeholder: "John Doe",          colSpan: 1 },
                  { label: "Phone *",          field: "phone",   placeholder: "+91 98765 43210",   colSpan: 1 },
                  { label: "Email *",          field: "email",   placeholder: "john@example.com",  colSpan: 2 },
                  { label: "Address Line 1 *", field: "line1",   placeholder: "House/Flat No., Street", colSpan: 2 },
                  { label: "Address Line 2",   field: "line2",   placeholder: "Landmark (optional)", colSpan: 2 },
                  { label: "City *",           field: "city",    placeholder: "Chennai",            colSpan: 1 },
                  { label: "State *",          field: "state",   placeholder: "Tamil Nadu",         colSpan: 1 },
                  { label: "ZIP Code *",       field: "zip",     placeholder: "600001",             colSpan: 1 },
                ].map((f) => (
                  <div key={f.field} className={`col-span-${f.colSpan} ${f.colSpan === 2 ? "col-span-2" : ""}`}>
                    <label className="block text-xs text-gray-500 mb-1.5">{f.label}</label>
                    <input
                      value={(address as any)[f.field]}
                      onChange={(e) => setAddress({ ...address, [f.field]: e.target.value })}
                      onFocus={() => play.focus()}
                      placeholder={f.placeholder}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-xs text-gray-500 mb-1.5">Country</label>
                  <select
                    value={address.country}
                    onChange={(e) => setAddress({ ...address, country: e.target.value })}
                    onFocus={() => play.focus()}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
                  >
                    <option>India</option>
                    <option>USA</option>
                    <option>UK</option>
                    <option>UAE</option>
                    <option>Singapore</option>
                    <option>Australia</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => { play.click(); setStep("cart") }}
                  className="px-5 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => {
                    if (!address.name || !address.phone || !address.email || !address.line1 || !address.city) {
                      play.failed()
                      toast.error("Fill all required fields")
                      return
                    }
                    play.stepComplete()
                    setStep("payment")
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
                >
                  Continue to Payment
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* ═══ PAYMENT ═════════════════════ */}
          {step === "payment" && (
            <div className="space-y-4">

              {/* Method selector */}
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                <h3 className="font-semibold text-white mb-4">Choose Payment Method</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "card",       label: "Credit / Debit Card", icon: CreditCard, desc: "Visa, Mastercard, Amex" },
                    { id: "upi",        label: "UPI",                 icon: Smartphone, desc: "GPay, PhonePe, Paytm"   },
                    { id: "netbanking", label: "Net Banking",         icon: Banknote,   desc: "All major banks"         },
                    { id: "cod",        label: "Cash on Delivery",    icon: Package,    desc: "Pay when delivered"      },
                  ].map((method) => {
                    const Icon = method.icon
                    return (
                      <button
                        key={method.id}
                        onClick={() => {
                          play.click()
                          setPaymentMethod(method.id as PaymentMethod)
                        }}
                        className={`p-4 rounded-xl border text-left transition-all ${
                          paymentMethod === method.id
                            ? "border-blue-500 bg-blue-500/10"
                            : "border-gray-700 bg-gray-800 hover:border-gray-600"
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            paymentMethod === method.id ? "bg-blue-600" : "bg-gray-700"
                          }`}>
                            <Icon size={15} className="text-white" />
                          </div>
                          <div className={`w-4 h-4 rounded-full border-2 ml-auto ${
                            paymentMethod === method.id ? "border-blue-500 bg-blue-500" : "border-gray-600"
                          }`} />
                        </div>
                        <p className="text-sm font-medium text-white">{method.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{method.desc}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* ─── Card Form ──────────────── */}
              {paymentMethod === "card" && (
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    <Lock size={14} className="text-green-400" />
                    Card Details
                    <span className="text-xs text-green-400 font-normal ml-auto">256-bit SSL Encrypted</span>
                  </h3>

                  {/* Card preview */}
                  <div
                    className="relative h-44 rounded-2xl p-6 overflow-hidden"
                    style={{ background: "linear-gradient(135deg, #1e3a8a, #7c3aed)" }}
                  >
                    <div className="absolute inset-0 opacity-10">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className="absolute rounded-full border border-white"
                          style={{
                            width:     `${(i + 1) * 80}px`,
                            height:    `${(i + 1) * 80}px`,
                            top:       "50%",
                            right:     "-20px",
                            transform: "translateY(-50%)",
                          }}
                        />
                      ))}
                    </div>
                    <div className="relative">
                      <div className="flex justify-between items-start mb-8">
                        <div className="w-10 h-7 bg-yellow-400 rounded" style={{ opacity: 0.9 }} />
                        <p className="text-white text-xs opacity-70">CREDIT</p>
                      </div>
                      <p className="text-white font-mono text-lg tracking-widest mb-4">
                        {card.number || "•••• •••• •••• ••••"}
                      </p>
                      <div className="flex justify-between">
                        <div>
                          <p className="text-white text-xs opacity-60">CARD HOLDER</p>
                          <p className="text-white text-sm font-medium">{card.name || "YOUR NAME"}</p>
                        </div>
                        <div>
                          <p className="text-white text-xs opacity-60">EXPIRES</p>
                          <p className="text-white text-sm font-medium">{card.expiry || "MM/YY"}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1.5">Card Number *</label>
                      <input
                        value={card.number}
                        onChange={(e) => setCard({ ...card, number: formatCard(e.target.value) })}
                        onFocus={() => play.focus()}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono tracking-wider"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1.5">Cardholder Name *</label>
                      <input
                        value={card.name}
                        onChange={(e) => setCard({ ...card, name: e.target.value.toUpperCase() })}
                        onFocus={() => play.focus()}
                        placeholder="JOHN DOE"
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1.5">Expiry *</label>
                        <input
                          value={card.expiry}
                          onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                          onFocus={() => play.focus()}
                          placeholder="MM/YY"
                          maxLength={5}
                          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1.5">CVV *</label>
                        <input
                          value={card.cvv}
                          onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                          onFocus={() => play.focus()}
                          placeholder="•••"
                          maxLength={4}
                          type="password"
                          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ─── UPI ────────────────────── */}
              {paymentMethod === "upi" && (
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
                  <h3 className="font-semibold text-white">UPI Payment</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { name: "Google Pay", emoji: "🔵" },
                      { name: "PhonePe",    emoji: "🟣" },
                      { name: "Paytm",      emoji: "🔷" },
                    ].map((app) => (
                      <button
                        key={app.name}
                        onClick={() => {
                          play.click()
                          setUpiId(`@${app.name.toLowerCase().replace(" ", "")}`)
                        }}
                        className="p-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl text-center transition-all"
                      >
                        <div className="text-2xl mb-2">{app.emoji}</div>
                        <p className="text-xs font-medium text-white">{app.name}</p>
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1.5">UPI ID *</label>
                    <input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      onFocus={() => play.focus()}
                      placeholder="yourname@upi"
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  {/* QR */}
                  <div className="flex flex-col items-center p-6 bg-gray-800 rounded-xl">
                    <div className="w-32 h-32 bg-white rounded-xl flex items-center justify-center mb-3">
                      <div className="grid grid-cols-5 gap-1 p-2">
                        {[...Array(25)].map((_, i) => (
                          <div
                            key={i}
                            className="w-4 h-4 rounded-sm"
                            style={{ background: Math.random() > 0.5 ? "#000" : "#fff" }}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-gray-400">Scan with any UPI app</p>
                    <p className="text-sm font-bold text-white mt-1">${total.toFixed(2)}</p>
                  </div>
                </div>
              )}

              {/* ─── Net Banking ────────────── */}
              {paymentMethod === "netbanking" && (
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
                  <h3 className="font-semibold text-white">Select Your Bank</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      "State Bank of India", "HDFC Bank",
                      "ICICI Bank",          "Axis Bank",
                      "Kotak Bank",          "Punjab National Bank",
                    ].map((b) => (
                      <button
                        key={b}
                        onClick={() => { play.click(); setBank(b) }}
                        className={`p-3 rounded-xl border text-left text-sm transition-all ${
                          bank === b
                            ? "border-blue-500 bg-blue-500/10 text-white"
                            : "border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600"
                        }`}
                      >
                        🏦 {b}
                      </button>
                    ))}
                  </div>
                  {bank && (
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-sm text-blue-400">
                      You will be redirected to {bank} for secure payment.
                    </div>
                  )}
                </div>
              )}

              {/* ─── COD ────────────────────── */}
              {paymentMethod === "cod" && (
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <div className="text-center py-6">
                    <div className="w-16 h-16 bg-yellow-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Banknote size={28} className="text-yellow-400" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">Cash on Delivery</h3>
                    <p className="text-gray-400 text-sm">Pay ${total.toFixed(2)} when your order arrives</p>
                    <div className="mt-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-left">
                      <p className="text-xs text-yellow-400 font-medium mb-2">Please keep exact change ready:</p>
                      <p className="text-2xl font-bold text-white">${total.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Pay button */}
              <div className="flex gap-3">
                <button
                  onClick={() => { play.click(); setStep("address") }}
                  className="px-5 py-3.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={processPayment}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-colors text-lg"
                >
                  <Lock size={16} />
                  Pay ${total.toFixed(2)}
                </button>
              </div>

              <p className="text-center text-xs text-gray-600 flex items-center justify-center gap-1">
                <Lock size={10} />
                Secured by 256-bit SSL encryption
              </p>
            </div>
          )}

          {/* ═══ PROCESSING ══════════════════ */}
          {step === "processing" && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-16 text-center">
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full" />
                <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <div className="absolute inset-3 bg-blue-500/10 rounded-full flex items-center justify-center">
                  <CreditCard size={20} className="text-blue-400" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Processing Payment</h3>
              <p className="text-gray-400">Please wait while we securely process your payment...</p>
              <div className="mt-6 flex justify-center gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ═══ SUCCESS ═════════════════════ */}
          {step === "success" && order && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <div
                className="p-10 text-center"
                style={{ background: "linear-gradient(135deg, #052e16, #14532d)" }}
              >
                <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/30">
                  <Check size={36} className="text-white" strokeWidth={3} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Payment Successful! 🎉</h2>
                <p className="text-green-300 text-sm">Your order has been confirmed</p>
              </div>

              <div className="p-6 space-y-4">
                <div className="bg-gray-800 rounded-xl p-4 text-center">
                  <p className="text-xs text-gray-500 mb-1">Order Number</p>
                  <p className="text-2xl font-bold text-white font-mono">{order.orderNumber}</p>
                </div>

                {items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-800">
                    <div>
                      <p className="text-sm font-medium text-white">{item.name}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold text-white">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}

                <div className="space-y-2 pt-2">
                  {[
                    { label: "Subtotal",  value: `$${subtotal.toFixed(2)}`               },
                    { label: "Tax (18%)", value: `$${tax.toFixed(2)}`                    },
                    { label: "Shipping",  value: shipping === 0 ? "Free" : `$${shipping}` },
                  ].map((row) => (
                    <div key={row.label} className="flex justify-between text-sm">
                      <span className="text-gray-500">{row.label}</span>
                      <span className="text-gray-300">{row.value}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-lg font-bold pt-3 border-t border-gray-800">
                    <span className="text-white">Total Paid</span>
                    <span className="text-green-400">${total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                  <p className="text-sm font-medium text-blue-400 mb-1">📦 Delivery Details</p>
                  <p className="text-sm text-gray-300">{address.name}</p>
                  <p className="text-xs text-gray-500">
                    {address.line1}, {address.city}, {address.state} {address.zip}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Confirmation sent to {address.email}
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => { play.click(); router.push("/dashboard/store/orders") }}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
                  >
                    View Orders
                  </button>
                  <button
                    onClick={() => { play.click(); router.push("/dashboard/store") }}
                    className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* ── ORDER SUMMARY ────────────────── */}
        {step !== "processing" && step !== "success" && (
          <div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 sticky top-6">
              <h3 className="font-semibold text-white mb-4">Order Summary</h3>

              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-400 truncate mr-2">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="text-white font-medium whitespace-nowrap">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-800 pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="text-white">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tax (18%)</span>
                  <span className="text-white">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Shipping</span>
                  <span className={shipping === 0 ? "text-green-400" : "text-white"}>
                    {shipping === 0 ? "Free 🎉" : `$${shipping}`}
                  </span>
                </div>
                {shipping === 0 && (
                  <p className="text-xs text-green-400">✓ Free shipping on orders over $500</p>
                )}
              </div>

              <div className="border-t border-gray-800 pt-3 mt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-white">Total</span>
                  <span className="text-white">${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-800 space-y-2">
                {[
                  "🔒 SSL Secured Checkout",
                  "✅ 100% Purchase Protection",
                  "📦 Fast Delivery",
                  "↩️ Easy Returns",
                ].map((badge) => (
                  <p key={badge} className="text-xs text-gray-500">{badge}</p>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}