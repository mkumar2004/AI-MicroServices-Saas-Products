import { baseApi } from "./baseApi"

export interface Workflow {
  id: string
  name: string
  status?: "active" | "inactive" | "draft"
  trigger?: any
  nodes?: any[]
  edges?: any[]
  canvas?: any
  createdAt?: string
}

export const flowApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWorkflows: builder.query<{ success: boolean; data: Workflow[] }, void>({
      query: () => "/api/flow/workflows",
      providesTags: ["Workflow"],
    }),
    createWorkflow: builder.mutation<{ success: boolean; data: Workflow }, any>({
      query: (body) => ({
        url: "/api/flow/workflows",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Workflow"],
    }),
    updateWorkflow: builder.mutation<{ success: boolean; data: Workflow }, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/api/flow/workflows/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Workflow"],
    }),
    runWorkflow: builder.mutation<{ success: boolean; data: any }, { id: string; triggerData: any }>({
      query: ({ id, triggerData }) => ({
        url: `/api/flow/workflows/${id}/run`,
        method: "POST",
        body: triggerData,
      }),
    }),
  }),
})

export const {
  useGetWorkflowsQuery,
  useCreateWorkflowMutation,
  useUpdateWorkflowMutation,
  useRunWorkflowMutation,
} = flowApi
