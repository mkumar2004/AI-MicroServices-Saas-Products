"use client"
import { useState } from "react"
import { Plus, X } from "lucide-react"

const PRESET_COLORS = [
  "#ffffff", "#ef4444", "#22c55e",
  "#3b82f6", "#eab308", "#ec4899",
  "#06b6d4", "#1a1a1a", "#f97316",
  "#8b5cf6", "#10b981", "#64748b",
]

interface ColorPickerProps {
  value:    string[]
  onChange: (colors: string[]) => void
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [showCustom, setShowCustom] = useState(false)
  const [customColor, setCustomColor] = useState("#000000")

  const toggleColor = (color: string) => {
    if (value.includes(color)) {
      onChange(value.filter((c) => c !== color))
    } else {
      onChange([...value, color])
    }
  }

  const addCustom = () => {
    if (!value.includes(customColor)) {
      onChange([...value, customColor])
    }
    setShowCustom(false)
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 items-center">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => toggleColor(color)}
            className={`w-9 h-9 rounded-xl transition-all border-2 ${
              value.includes(color)
                ? "border-blue-500 scale-110"
                : "border-transparent hover:scale-105"
            }`}
            style={{ background: color }}
          />
        ))}

        {/* Custom colors added by user */}
        {value
          .filter((c) => !PRESET_COLORS.includes(c))
          .map((color) => (
            <div key={color} className="relative group">
              <button
                type="button"
                onClick={() => toggleColor(color)}
                className="w-9 h-9 rounded-xl border-2 border-blue-500"
                style={{ background: color }}
              />
              <button
                onClick={() => onChange(value.filter((c) => c !== color))}
                className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full hidden group-hover:flex items-center justify-center"
              >
                <X size={10} className="text-white" />
              </button>
            </div>
          ))
        }

        {/* Add custom color */}
        {showCustom ? (
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="w-9 h-9 rounded-xl cursor-pointer border-0 bg-transparent"
            />
            <button
              type="button"
              onClick={addCustom}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowCustom(false)}
              className="text-xs text-gray-500 hover:text-gray-400"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowCustom(true)}
            className="w-9 h-9 rounded-xl border-2 border-dashed border-gray-600 hover:border-gray-500 flex items-center justify-center transition-colors"
          >
            <Plus size={16} className="text-gray-500" />
          </button>
        )}
      </div>

      {/* Selected colors preview */}
      {value.length > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <p className="text-xs text-gray-500">Selected:</p>
          <div className="flex gap-1">
            {value.map((c) => (
              <div
                key={c}
                className="w-4 h-4 rounded-full"
                style={{ background: c }}
                title={c}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}