import { baseApi } from "./baseApi"

export interface Invoice {
  id: string
  clientName: string
  clientEmail: string
  amount: number
  status: "paid" | "pending" | "overdue"
  dueDate: string
  items: Array<{ description: string; quantity: number; unitPrice: number }>
  createdAt?: string
}

export interface Expense {
  id: string
  title: string
  category: string
  amount: number
  date: string
  createdAt?: string
}

export const booksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInvoices: builder.query<{ success: boolean; data: Invoice[] }, void>({
      query: () => "/api/books/invoices",
      providesTags: ["Invoice"],
    }),
    createInvoice: builder.mutation<{ success: boolean; data: Invoice }, Partial<Invoice>>({
      query: (body) => ({
        url: "/api/books/invoices",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Invoice"],
    }),
    getExpenses: builder.query<{ success: boolean; data: Expense[] }, void>({
      query: () => "/api/books/expenses",
      providesTags: ["Expense"],
    }),
    createExpense: builder.mutation<{ success: boolean; data: Expense }, Partial<Expense>>({
      query: (body) => ({
        url: "/api/books/expenses",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Expense"],
    }),
    getBooksSummary: builder.query<{ success: boolean; data: any }, void>({
      query: () => "/api/books/summary",
      providesTags: ["Invoice", "Expense"],
    }),
  }),
})

export const {
  useGetInvoicesQuery,
  useCreateInvoiceMutation,
  useGetExpensesQuery,
  useCreateExpenseMutation,
  useGetBooksSummaryQuery,
} = booksApi
