import { create } from "zustand"
import api from "../services/api"
import type { Overtime } from "../types"

interface OvertimeState {
  overtimes: Overtime[]
  allOvertimes: { data: Overtime[]; meta?: any }
  loading: boolean
  fetchMyOvertimes: () => Promise<void>
  fetchAllOvertimes: (params?: Record<string, any>) => Promise<void>
  submitOvertime: (data: any) => Promise<{ success: boolean; message?: string }>
  approveOvertime: (id: number) => Promise<boolean>
  rejectOvertime: (id: number) => Promise<boolean>
}

export const useOvertimeStore = create<OvertimeState>((set, get) => ({
  overtimes: [],
  allOvertimes: { data: [] },
  loading: false,

  fetchMyOvertimes: async () => {
    set({ loading: true })
    try {
      const res = await api.get("/overtimes/my")
      set({ overtimes: res.data.data || [] })
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },

  fetchAllOvertimes: async (params = {}) => {
    set({ loading: true })
    try {
      const res = await api.get("/overtimes", { params })
      set({ allOvertimes: res.data })
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },

  submitOvertime: async (data) => {
    try {
      const res = await api.post("/overtimes", data)
      get().fetchMyOvertimes()
      return { success: true, message: res.data.message }
    } catch {
      return { success: false }
    }
  },

  approveOvertime: async (id) => {
    try {
      await api.put(`/overtimes/${id}/approve`)
      get().fetchAllOvertimes()
      return true
    } catch { return false }
  },

  rejectOvertime: async (id) => {
    try {
      await api.put(`/overtimes/${id}/reject`)
      get().fetchAllOvertimes()
      return true
    } catch { return false }
  },
}))
