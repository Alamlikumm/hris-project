import { create } from "zustand"
import api from "../services/api"
import type { SalaryComponent } from "../types"

interface SalaryComponentState {
  components: SalaryComponent[]
  loading: boolean
  fetchComponents: () => Promise<void>
  createComponent: (data: Partial<SalaryComponent>) => Promise<boolean>
  updateComponent: (id: number, data: Partial<SalaryComponent>) => Promise<boolean>
  deleteComponent: (id: number) => Promise<boolean>
}

export const useSalaryComponentStore = create<SalaryComponentState>((set, get) => ({
  components: [],
  loading: false,

  fetchComponents: async () => {
    set({ loading: true })
    try {
      const res = await api.get("/salary-components")
      set({ components: res.data.data || [] })
    } catch { /* ignored */ }
    finally { set({ loading: false }) }
  },

  createComponent: async (data) => {
    try {
      await api.post("/salary-components", data)
      get().fetchComponents()
      return true
    } catch {
      return false
    }
  },

  updateComponent: async (id, data) => {
    try {
      await api.put(`/salary-components/${id}`, data)
      get().fetchComponents()
      return true
    } catch {
      return false
    }
  },

  deleteComponent: async (id) => {
    try {
      await api.delete(`/salary-components/${id}`)
      get().fetchComponents()
      return true
    } catch {
      return false
    }
  },
}))
