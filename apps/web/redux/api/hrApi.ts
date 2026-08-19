import { baseApi } from "./baseApi"

export interface Employee {
  id: string
  employeeId?: string
  firstName?: string
  lastName?: string
  name?: string
  email: string
  department: string
  role?: string
  position?: string
  salary: number
  joinDate?: string
  status: string
  createdAt?: string
}

export const hrApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEmployees: builder.query<{ success: boolean; data: Employee[] }, void>({
      query: () => "/api/hr/employees",
      providesTags: ["Employee"],
    }),
    createEmployee: builder.mutation<{ success: boolean; data: Employee }, Partial<Employee>>({
      query: (body) => ({
        url: "/api/hr/employees",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Employee"],
    }),
    deleteEmployee: builder.mutation<{ success: boolean; message?: string }, string>({
      query: (id) => ({
        url: `/api/hr/employees/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Employee"],
    }),
    getAttendance: builder.query<{ success: boolean; data: any[] }, void>({
      query: () => "/api/hr/attendance",
      providesTags: ["Attendance"],
    }),
    getLeaves: builder.query<{ success: boolean; data: any[] }, void>({
      query: () => "/api/hr/leaves",
      providesTags: ["Leave"],
    }),
    applyLeave: builder.mutation<{ success: boolean; data: any }, any>({
      query: (body) => ({
        url: "/api/hr/leaves",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Leave"],
    }),
    updateLeaveStatus: builder.mutation<{ success: boolean; data: any }, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/api/hr/leaves/${id}/status`,
        method: "PUT",
        body: { status },
      }),
      invalidatesTags: ["Leave"],
    }),
    getPayroll: builder.query<{ success: boolean; data: any[] }, void>({
      query: () => "/api/hr/payroll",
      providesTags: ["Payroll"],
    }),
    generatePayroll: builder.mutation<{ success: boolean; data: any }, void>({
      query: () => ({
        url: "/api/hr/payroll/generate",
        method: "POST",
      }),
      invalidatesTags: ["Payroll"],
    }),
    processPayrollPayment: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/api/hr/payroll/${id}/pay`,
        method: "POST",
      }),
      invalidatesTags: ["Payroll"],
    }),
  }),
})

export const {
  useGetEmployeesQuery,
  useCreateEmployeeMutation,
  useDeleteEmployeeMutation,
  useGetAttendanceQuery,
  useGetLeavesQuery,
  useApplyLeaveMutation,
  useUpdateLeaveStatusMutation,
  useGetPayrollQuery,
  useGeneratePayrollMutation,
  useProcessPayrollPaymentMutation,
} = hrApi
