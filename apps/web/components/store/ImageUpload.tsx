"use client"
import { useState, useRef } from "react"
import { Upload, X, Edit2, ImageIcon } from "lucide-react"
import toast from "react-hot-toast"

interface ImageUploadProps {
  value?:    string
  onChange:  (url: string) => void
  label?:    string
  size?:     string
  aspect?:   string
}

export default function ImageUpload({
  value,
  onChange,
  label   = "Upload Image",
  size    = "765 x 850",
  aspect  = "recommended",
}: ImageUploadProps) {
  const [dragging, setDragging]  = useState(false)
  const [loading,  setLoading]   = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

//   const handleFile = async (file: File) => {
//     if (!file.type.startsWith("image/")) {
//       toast.error("Please upload an image file")
//       return
//     }
//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("Image must be under 5MB")
//       return
//     }

//     setLoading(true)
//     try {
//       // Convert to base64 for preview
//       const reader = new FileReader()
//       reader.onload = (e) => {
//         onChange(e.target?.result as string)
//         setLoading(false)
//       }
//       reader.readAsDataURL(file)
//     } catch {
//       toast.error("Failed to upload image")
//       setLoading(false)
//     }
//   }
const handleFile = async (file: File) => {
  if (!file.type.startsWith("image/")) {
    toast.error("Please upload an image file")
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    toast.error("Image must be under 10MB")
    return
  }

  setLoading(true)
  try {
    // Compress image before converting to base64
    const compressed = await compressImage(file, 800, 0.7)
    onChange(compressed)
  } catch {
    toast.error("Failed to process image")
  } finally {
    setLoading(false)
  }
}

// Add this helper function before the component
const compressImage = (
  file:    File,
  maxSize: number,
  quality: number
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas  = document.createElement("canvas")
        let { width, height } = img

        // Resize if too large
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width)
            width  = maxSize
          } else {
            width  = Math.round((width * maxSize) / height)
            height = maxSize
          }
        }

        canvas.width  = width
        canvas.height = height

        const ctx = canvas.getContext("2d")
        if (!ctx) { reject(new Error("Canvas failed")); return }

        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL("image/jpeg", quality))
      }
      img.onerror = () => reject(new Error("Image load failed"))
      img.src     = e.target?.result as string
    }
    reader.onerror = () => reject(new Error("File read failed"))
    reader.readAsDataURL(file)
  })
}

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div className="relative">
      {value ? (
        // ─── Image Preview ──────────────────
        <div className="relative rounded-xl overflow-hidden border border-gray-700 group">
          <img
            src={value}
            alt="Product"
            className="w-full object-cover"
            style={{ maxHeight: "300px" }}
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              onClick={() => inputRef.current?.click()}
              className="p-2 bg-blue-600 rounded-xl text-white hover:bg-blue-700 transition-colors"
            >
              <Edit2 size={16} />
            </button>
            <button
              onClick={() => onChange("")}
              className="p-2 bg-red-600 rounded-xl text-white hover:bg-red-700 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : (
        // ─── Upload Zone ────────────────────
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`
            flex flex-col items-center justify-center
            rounded-xl border-2 border-dashed cursor-pointer
            transition-all p-8 text-center
            ${dragging
              ? "border-blue-500 bg-blue-500/10"
              : "border-gray-700 bg-gray-800 hover:border-gray-600"
            }
          `}
        >
          {loading ? (
            <div className="w-8 h-8 border-2 border-gray-600 border-t-blue-500 rounded-full animate-spin mb-3" />
          ) : (
            <div className="w-12 h-12 bg-gray-700 rounded-xl flex items-center justify-center mb-3">
              <ImageIcon size={20} className="text-gray-400" />
            </div>
          )}
          <p className="text-sm font-medium text-gray-300 mb-1">{label}</p>
          <p className="text-xs text-gray-600">{size}</p>
          <p className="text-xs text-gray-600">Please choose an image according to the expected ratio</p>
          <div className="mt-3 flex items-center gap-2 px-4 py-2 bg-blue-600/10 border border-blue-500/30 rounded-lg">
            <Upload size={12} className="text-blue-400" />
            <span className="text-xs text-blue-400">Click or drag to upload</span>
          </div>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
        }}
      />
    </div>
  )
}