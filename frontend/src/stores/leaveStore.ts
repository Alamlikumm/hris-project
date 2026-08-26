import { create } from "zustand"
import api from "../services/api"
import type { Leave, LeaveFormData } from "../types"

interface LeaveState {
  leaves: Leave[]
  loading: boolean
  showForm: boolean
  submitting: boolean
  setShowForm: (show: boolean) => void
  fetchLeaves: () => Promise<void>
  submitLeave: (form: LeaveFormData) => Promise<boolean>
  approveLeave: (id: number) => Promise<boolean>
  rejectLeave: (id: number) => Promise<boolean>
}

export const useLeaveStore = create<LeaveState>((set, get) => ({
  leaves: [],
  loading: false,
  showForm: false,
  submitting: false,

  setShowForm: (show) => set({ showForm: show }),

  fetchLeaves: async () => {
    set({ loading: true })
    try {
      const res = await api.get("/leaves/my")
      set({ leaves: res.data.data || [] })
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },

  submitLeave: async (form) => {
    set({ submitting: true })
    try {
      await api.post("/leaves", form)
      set({ submitting: false, showForm: false })
      get().fetchLeaves()
      return true
    } catch {
      set({ submitting: false })
      return false
    }
  },

  approveLeave: async (id) => {
    try {
      await api.put(`/leaves/${id}/approve`)
      get().fetchLeaves()
      return true
    } catch {
      return false
    }
  },

  rejectLeave: async (id) => {
    try {
      await api.put(`/leaves/${id}/reject`)
      get().fetchLeaves()
      return true
    } catch {
      return false
    }
  },
}))
