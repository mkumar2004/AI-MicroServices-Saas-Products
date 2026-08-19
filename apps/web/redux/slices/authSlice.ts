import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import { User, Org } from "../api/authApi"

interface AuthState {
  user: User | null
  org: Org | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
}

const initialState: AuthState = {
  user: null,
  org: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
}

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User | null; org: Org | null; token?: string | null }>
    ) => {
      state.user = action.payload.user
      state.org = action.payload.org
      if (action.payload.token !== undefined) {
        state.token = action.payload.token
      }
      state.isAuthenticated = !!action.payload.user
      state.isLoading = false
    },
    logoutUser: (state) => {
      state.user = null
      state.org = null
      state.token = null
      state.isAuthenticated = false
      state.isLoading = false
      if (typeof document !== "undefined") {
        document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;"
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
  },
})

export const { setCredentials, logoutUser, setLoading } = authSlice.actions
export default authSlice.reducer
