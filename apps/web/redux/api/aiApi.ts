import { baseApi } from "./baseApi"

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    sendChatMessage: builder.mutation<
      { success: boolean; data: { reply: string } },
      { message: string; history?: any[] }
    >({
      query: (body) => ({
        url: "/api/ai/chat",
        method: "POST",
        body,
      }),
    }),
  }),
})

export const { useSendChatMessageMutation } = aiApi
