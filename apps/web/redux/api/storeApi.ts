import { baseApi } from "./baseApi"

export interface Product {
  id: string
  name: string
  description?: string
  price: number
  comparePrice?: number
  category?: string
  stock: number
  sku?: string
  images?: string[]
  tags?: string[]
  brand?: string
  slug?: string
  status?: string
  createdAt?: string
}

export const storeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<{ success: boolean; data: Product[] }, void>({
      query: () => "/api/store/products",
      providesTags: ["Product"],
    }),
    getProductById: builder.query<{ success: boolean; data: Product }, string>({
      query: (id) => `/api/store/products/${id}`,
      providesTags: (result, error, id) => [{ type: "Product", id }],
    }),
    createProduct: builder.mutation<{ success: boolean; data: Product }, Partial<Product>>({
      query: (body) => ({
        url: "/api/store/products",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Product"],
    }),
    updateProduct: builder.mutation<{ success: boolean; data: Product }, { id: string; data: Partial<Product> }>({
      query: ({ id, data }) => ({
        url: `/api/store/products/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => ["Product", { type: "Product", id }],
    }),
    deleteProduct: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/api/store/products/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Product"],
    }),
    getOrders: builder.query<{ success: boolean; data: any[] }, void>({
      query: () => "/api/store/orders",
      providesTags: ["Order"],
    }),
    createOrder: builder.mutation<{ success: boolean; data: any }, any>({
      query: (body) => ({
        url: "/api/store/orders",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Order"],
    }),
    getStock: builder.query<{ success: boolean; data: any[] }, void>({
      query: () => "/api/store/stock",
      providesTags: ["Stock"],
    }),
    getStockStats: builder.query<{ success: boolean; data: any }, void>({
      query: () => "/api/store/stock/stats",
      providesTags: ["Stock"],
    }),
    getStockLogs: builder.query<{ success: boolean; data: any[] }, void>({
      query: () => "/api/store/stock/logs",
      providesTags: ["Stock"],
    }),
    updateStock: builder.mutation<{ success: boolean; data: any }, { id: string; stock: number }>({
      query: ({ id, stock }) => ({
        url: `/api/store/stock/${id}`,
        method: "PUT",
        body: { stock },
      }),
      invalidatesTags: ["Stock", "Product"],
    }),
    getStoreBuilderConfig: builder.query<{ success: boolean; data: any }, void>({
      query: () => "/api/store/builder",
    }),
    updateStoreBuilderConfig: builder.mutation<{ success: boolean; data: any }, any>({
      query: (body) => ({
        url: "/api/store/builder",
        method: "PUT",
        body,
      }),
    }),
    getPublicStoreBySlug: builder.query<{ success: boolean; data: any }, string>({
      query: (slug) => `/api/store/builder/public/${slug}`,
    }),
    getPublicProductsBySlug: builder.query<{ success: boolean; data: Product[] }, string>({
      query: (slug) => `/api/store/products/public?storeSlug=${slug}`,
    }),
    processCheckout: builder.mutation<{ success: boolean; data: any }, any>({
      query: (body) => ({
        url: "/api/store/payment/checkout",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Order"],
    }),
  }),
})

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetOrdersQuery,
  useCreateOrderMutation,
  useGetStockQuery,
  useGetStockStatsQuery,
  useGetStockLogsQuery,
  useUpdateStockMutation,
  useGetStoreBuilderConfigQuery,
  useUpdateStoreBuilderConfigMutation,
  useGetPublicStoreBySlugQuery,
  useGetPublicProductsBySlugQuery,
  useProcessCheckoutMutation,
} = storeApi
