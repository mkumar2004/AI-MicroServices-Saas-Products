import { baseApi } from "./baseApi"

export interface User {
  id: string
  email: string
  name: string
  role: string
  orgId: string
  emailVerified?: boolean
  avatar?: string
  createdAt?: string
}

export interface Org {
  id: string
  name: string
  slug: string
  plan: string
  ownerId: string
  createdAt?: string
}

export interface AuthMeResponse {
  success: boolean
  data: {
    user: User
    org: Org | null
  }
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<AuthMeResponse, void>({
      query: () => "/api/auth/me",
      providesTags: ["Auth"],
    }),
    register: builder.mutation<
      { success: boolean; message: string; data: { uid: string; email: string; orgId: string } },
      { email: string; password?: string; name: string; orgName: string }
    >({
      query: (body) => ({
        url: "/api/auth/register",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
    updateProfile: builder.mutation<{ success: boolean; message: string }, { name: string; avatar?: string }>({
      query: (body) => ({
        url: "/api/auth/profile",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
  }),
})

export const { useGetMeQuery, useLazyGetMeQuery, useRegisterMutation, useUpdateProfileMutation } = authApi
