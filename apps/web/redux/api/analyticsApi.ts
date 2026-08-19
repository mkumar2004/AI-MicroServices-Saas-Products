import { baseApi } from "./baseApi"

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOverviewAnalytics: builder.query<{ success: boolean; data: any }, void>({
      query: () => "/api/analytics/overview",
      providesTags: ["Analytics"],
    }),
    getSalesAnalytics: builder.query<{ success: boolean; data: any }, void>({
      query: () => "/api/analytics/sales",
      providesTags: ["Analytics"],
    }),
  }),
})

export const { useGetOverviewAnalyticsQuery, useGetSalesAnalyticsQuery } = analyticsApi
