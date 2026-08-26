import { create } from "zustand"
import api from "../services/api"
import type { DashboardStats } from "../types"

interface DashboardState {
  stats: DashboardStats | null
  loading: boolean
  fetchStats: () => Promise<void>
}

export const useDashboardStore = create<DashboardState>((set) => ({
  stats: null,
  loading: false,

  fetchStats: async () => {
    set({ loading: true })
    try {
      const res = await api.get("/dashboard/stats")
      set({ stats: res.data.data })
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },
}))
