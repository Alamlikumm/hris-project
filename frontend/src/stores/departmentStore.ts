import { create } from "zustand"
import api from "../services/api"
import type { Department } from "../types"

interface DepartmentState {
  departments: Department[]
  loading: boolean
  fetchDepartments: () => Promise<void>
  createDepartment: (data: Partial<Department>) => Promise<boolean>
  updateDepartment: (id: number, data: Partial<Department>) => Promise<boolean>
  deleteDepartment: (id: number) => Promise<boolean>
}

export const useDepartmentStore = create<DepartmentState>((set, get) => ({
  departments: [],
  loading: false,

  fetchDepartments: async () => {
    set({ loading: true })
    try {
      const res = await api.get("/departments")
      set({ departments: res.data.data || [] })
    } catch { /* ignored */ }
    finally { set({ loading: false }) }
  },

  createDepartment: async (data) => {
    try {
      await api.post("/departments", data)
      get().fetchDepartments()
      return true
    } catch {
      return false
    }
  },

  updateDepartment: async (id, data) => {
    try {
      await api.put(`/departments/${id}`, data)
      get().fetchDepartments()
      return true
    } catch {
      return false
    }
  },

  deleteDepartment: async (id) => {
    try {
      await api.delete(`/departments/${id}`)
      get().fetchDepartments()
      return true
    } catch {
      return false
    }
  },
}))
