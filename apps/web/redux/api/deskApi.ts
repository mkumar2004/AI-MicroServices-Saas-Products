import { baseApi } from "./baseApi"

export interface Ticket {
  id: string
  subject: string
  customerName: string
  customerEmail: string
  priority: "low" | "medium" | "high" | "urgent"
  status: "open" | "in-progress" | "resolved" | "closed"
  createdAt?: string
}

export const deskApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTickets: builder.query<{ success: boolean; data: Ticket[] }, void>({
      query: () => "/api/desk/tickets",
      providesTags: ["Ticket"],
    }),
    getTicketById: builder.query<{ success: boolean; data: Ticket }, string>({
      query: (id) => `/api/desk/tickets/${id}`,
      providesTags: (result, error, id) => [{ type: "Ticket", id }],
    }),
    createTicket: builder.mutation<{ success: boolean; data: Ticket }, Partial<Ticket>>({
      query: (body) => ({
        url: "/api/desk/tickets",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Ticket"],
    }),
  }),
})

export const { useGetTicketsQuery, useGetTicketByIdQuery, useCreateTicketMutation } = deskApi
