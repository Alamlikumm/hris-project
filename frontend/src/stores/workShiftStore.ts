import { create } from "zustand"
import api from "../services/api"
import type { WorkShift } from "../types"

interface WorkShiftState {
  shifts: WorkShift[]
  loading: boolean
  fetchShifts: () => Promise<void>
  createShift: (data: Partial<WorkShift>) => Promise<boolean>
  updateShift: (id: number, data: Partial<WorkShift>) => Promise<boolean>
  deleteShift: (id: number) => Promise<boolean>
}

export const useWorkShiftStore = create<WorkShiftState>((set, get) => ({
  shifts: [],
  loading: false,

  fetchShifts: async () => {
    set({ loading: true })
    try {
      const res = await api.get("/work-shifts")
      set({ shifts: res.data.data || [] })
    } catch { /* ignored */ }
    finally { set({ loading: false }) }
  },

  createShift: async (data) => {
    try {
      await api.post("/work-shifts", data)
      get().fetchShifts()
      return true
    } catch {
      return false
    }
  },

  updateShift: async (id, data) => {
    try {
      await api.put(`/work-shifts/${id}`, data)
      get().fetchShifts()
      return true
    } catch {
      return false
    }
  },

  deleteShift: async (id) => {
    try {
      await api.delete(`/work-shifts/${id}`)
      get().fetchShifts()
      return true
    } catch {
      return false
    }
  },
}))
