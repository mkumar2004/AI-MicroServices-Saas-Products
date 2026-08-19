import { createSlice, PayloadAction } from "@reduxjs/toolkit"

interface UIState {
  isSidebarOpen: boolean
  activeModule: string
  activeModal: string | null
}

const initialState: UIState = {
  isSidebarOpen: true,
  activeModule: "dashboard",
  activeModal: null,
}

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.isSidebarOpen = action.payload
    },
    setActiveModule: (state, action: PayloadAction<string>) => {
      state.activeModule = action.payload
    },
    openModal: (state, action: PayloadAction<string>) => {
      state.activeModal = action.payload
    },
    closeModal: (state) => {
      state.activeModal = null
    },
  },
})

export const { toggleSidebar, setSidebarOpen, setActiveModule, openModal, closeModal } = uiSlice.actions
export default uiSlice.reducer
