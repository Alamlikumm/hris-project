import { create } from "zustand"
import api from "../services/api"
import type { User } from "../types"

interface AuthState {
  user: User | null
  loading: boolean
  checkAuth: () => Promise<void>
  login: (email: string, password: string) => Promise<{ success: boolean }>
  logout: () => Promise<void>
  setUser: (user: User | null) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  checkAuth: async () => {
    const token = localStorage.getItem("token")
    if (!token) {
      set({ loading: false })
      return
    }
    try {
      const res = await api.get("/auth/me")
      set({ user: res.data.data, loading: false })
    } catch {
      localStorage.removeItem("token")
      set({ user: null, loading: false })
    }
  },

  login: async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password })
      localStorage.setItem("token", res.data.data.token)
      set({ user: res.data.data.user })
      return { success: true }
    } catch {
      return { success: false }
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout")
    } catch { /* tetap logout */ }
    localStorage.removeItem("token")
    set({ user: null })
  },

  setUser: (user) => set({ user }),
}))
