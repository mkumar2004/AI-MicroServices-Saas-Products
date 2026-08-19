import { baseApi } from "./baseApi"

export interface Contact {
  id: string
  name: string
  email: string
  phone?: string
  company?: string
  status?: string
  createdAt?: string
}

export interface Deal {
  id: string
  title: string
  value: number
  stage: string
  contactId?: string
  createdAt?: string
}

export const crmApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getContacts: builder.query<{ success: boolean; data: Contact[] }, void>({
      query: () => "/api/crm/contacts",
      providesTags: ["CRMContact"],
    }),
    createContact: builder.mutation<{ success: boolean; data: Contact }, Partial<Contact>>({
      query: (body) => ({
        url: "/api/crm/contacts",
        method: "POST",
        body,
      }),
      invalidatesTags: ["CRMContact"],
    }),
    getDeals: builder.query<{ success: boolean; data: Deal[] }, void>({
      query: () => "/api/crm/deals",
      providesTags: ["CRMDeal"],
    }),
    createDeal: builder.mutation<{ success: boolean; data: Deal }, Partial<Deal>>({
      query: (body) => ({
        url: "/api/crm/deals",
        method: "POST",
        body,
      }),
      invalidatesTags: ["CRMDeal"],
    }),
  }),
})

export const {
  useGetContactsQuery,
  useCreateContactMutation,
  useGetDealsQuery,
  useCreateDealMutation,
} = crmApi
