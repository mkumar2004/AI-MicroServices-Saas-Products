// ─── API URL Helper ─────────────────────────
// In production (behind nginx reverse proxy), API calls use relative paths
// In development, they go to localhost:4000 (API Gateway)
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

export function apiUrl(path: string): string {
  // If path already starts with http, return as-is
  if (path.startsWith("http")) return path

  // Ensure path starts with /
  const cleanPath = path.startsWith("/") ? path : `/${path}`

  return `${API_BASE}${cleanPath}`
}

export default API_BASE
