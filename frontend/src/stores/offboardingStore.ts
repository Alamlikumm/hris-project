import { create } from "zustand"
import api from "../services/api"
import type { Offboarding } from "../types"

interface OffboardingState {
  offboardings: { data: Offboarding[]; meta?: any }
  loading: boolean
  fetchOffboardings: (params?: Record<string, any>) => Promise<void>
  createOffboarding: (data: any) => Promise<{ success: boolean; message?: string }>
  updateChecklist: (id: number, data: any) => Promise<boolean>
  completeOffboarding: (id: number) => Promise<boolean>
}

export const useOffboardingStore = create<OffboardingState>((set, get) => ({
  offboardings: { data: [] },
  loading: false,

  fetchOffboardings: async (params = {}) => {
    set({ loading: true })
    try {
      const res = await api.get("/offboardings", { params })
      set({ offboardings: res.data })
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },

  createOffboarding: async (data) => {
    try {
      const res = await api.post("/offboardings", data)
      get().fetchOffboardings()
      return { success: true, message: res.data.message }
    } catch { return { success: false } }
  },

  updateChecklist: async (id, data) => {
    try {
      await api.put(`/offboardings/${id}/checklist`, data)
      get().fetchOffboardings()
      return true
    } catch { return false }
  },

  completeOffboarding: async (id) => {
    try {
      await api.put(`/offboardings/${id}/complete`)
      get().fetchOffboardings()
      return true
    } catch { return false }
  },
}))
