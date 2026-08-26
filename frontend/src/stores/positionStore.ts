import { create } from "zustand"
import api from "../services/api"
import type { Position } from "../types"

interface PositionState {
  positions: Position[]
  loading: boolean
  fetchPositions: () => Promise<void>
  createPosition: (data: Partial<Position>) => Promise<boolean>
  updatePosition: (id: number, data: Partial<Position>) => Promise<boolean>
  deletePosition: (id: number) => Promise<boolean>
}

export const usePositionStore = create<PositionState>((set, get) => ({
  positions: [],
  loading: false,

  fetchPositions: async () => {
    set({ loading: true })
    try {
      const res = await api.get("/positions")
      set({ positions: res.data.data || [] })
    } catch { /* ignored */ }
    finally { set({ loading: false }) }
  },

  createPosition: async (data) => {
    try {
      await api.post("/positions", data)
      get().fetchPositions()
      return true
    } catch {
      return false
    }
  },

  updatePosition: async (id, data) => {
    try {
      await api.put(`/positions/${id}`, data)
      get().fetchPositions()
      return true
    } catch {
      return false
    }
  },

  deletePosition: async (id) => {
    try {
      await api.delete(`/positions/${id}`)
      get().fetchPositions()
      return true
    } catch {
      return false
    }
  },
}))
