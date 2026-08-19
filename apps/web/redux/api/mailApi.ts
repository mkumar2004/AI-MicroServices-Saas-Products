import { baseApi } from "./baseApi"

export interface EmailMessage {
  id: string
  from: string
  to: string
  subject: string
  body: string
  folder: "inbox" | "sent" | "draft" | "trash"
  read: boolean
  createdAt?: string
}

export const mailApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEmails: builder.query<{ success: boolean; data: EmailMessage[] }, { folder?: string }>({
      query: (params) => ({
        url: "/api/mail",
        params: { folder: params?.folder || "inbox" },
      }),
      providesTags: ["Mail"],
    }),
    sendEmail: builder.mutation<
      { success: boolean; message: string; data: EmailMessage },
      { to: string; subject: string; body: string; cc?: string; bcc?: string }
    >({
      query: (body) => ({
        url: "/api/mail/send",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Mail"],
    }),
    saveDraft: builder.mutation<
      { success: boolean; data: EmailMessage },
      { to?: string; subject?: string; body?: string }
    >({
      query: (body) => ({
        url: "/api/mail/draft",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Mail"],
    }),
  }),
})

export const { useGetEmailsQuery, useSendEmailMutation, useSaveDraftMutation } = mailApi
