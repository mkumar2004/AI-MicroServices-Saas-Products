import React from "react"

// BUTTON
export const Button = ({
  children,
  onClick,
  variant = "primary",
  disabled = false,
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: "primary" | "secondary" | "danger"
  disabled?: boolean
}) => {
  const styles: Record<string, string> = {
    primary:   "bg-blue-600 hover:bg-blue-700 text-white",
    secondary: "bg-gray-700 hover:bg-gray-600 text-white",
    danger:    "bg-red-600 hover:bg-red-700 text-white",
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 rounded-lg font-medium transition-colors ${styles[variant]} disabled:opacity-50`}
    >
      {children}
    </button>
  )
}

// CARD
export const Card = ({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) => (
  <div className={`bg-gray-900 border border-gray-800 rounded-xl p-6 ${className}`}>
    {children}
  </div>
)

// BADGE
export const Badge = ({
  label,
  color = "blue",
}: {
  label: string
  color?: string
}) => (
  <span className={`text-xs px-2 py-1 rounded-full bg-${color}-500/10 text-${color}-400 border border-${color}-500/20`}>
    {label}
  </span>
)

// INPUT
export const Input = ({
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  placeholder?: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  type?: string
}) => (
  <input
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
  />
)

// SPINNER
export const Spinner = () => (
  <div className="w-5 h-5 border-2 border-gray-600 border-t-blue-500 rounded-full animate-spin" />
)
