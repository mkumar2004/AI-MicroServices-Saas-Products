import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"
import { apiUrl } from "@/lib/api"

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
    prepareHeaders: (headers) => {
      // Get token from cookie if available
      if (typeof document !== "undefined") {
        const match = document.cookie.match(/(?:^|; )token=([^;]*)/)
        if (match && match[1]) {
          headers.set("Authorization", `Bearer ${match[1]}`)
        }
      }
      return headers
    },
  }),
  tagTypes: [
    "Auth",
    "Product",
    "Order",
    "Stock",
    "CRMContact",
    "CRMDeal",
    "Invoice",
    "Expense",
    "Ticket",
    "Employee",
    "Attendance",
    "Leave",
    "Payroll",
    "Mail",
    "Workflow",
    "Analytics",
  ],
  endpoints: () => ({}),
})
