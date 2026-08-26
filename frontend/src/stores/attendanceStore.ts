import { create } from "zustand"
import api from "../services/api"
import type { Attendance } from "../types"

interface AttendanceState {
  attendances: Attendance[]
  loading: boolean
  clocking: boolean
  todayAttendance: Attendance | null
  month: string
  setMonth: (month: string) => void
  fetchAttendances: () => Promise<void>
  clockIn: () => Promise<{ success: boolean; data?: Attendance; message?: string }>
  clockOut: () => Promise<{ success: boolean; data?: Attendance; message?: string }>
}

export const useAttendanceStore = create<AttendanceState>((set, get) => ({
  attendances: [],
  loading: false,
  clocking: false,
  todayAttendance: null,
  month: (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` })(),

  setMonth: (month) => set({ month }),

  fetchAttendances: async () => {
    const { month } = get()
    set({ loading: true })
    try {
      const [yr, mo] = month.split("-")
      const res = await api.get("/attendance/my", { params: { month: parseInt(mo), year: parseInt(yr) } })
      const data: Attendance[] = res.data.data || []
      set({ attendances: data })
      if (get().todayAttendance === null) {
        const d = new Date()
        const t = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
        set({ todayAttendance: data.find((a) => a.date === t) || null })
      }
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },

  clockIn: async () => {
    set({ clocking: true })
    try {
      const res = await api.post("/attendance/clock-in")
      const data: Attendance = res.data.data
      set({ todayAttendance: data, clocking: false })
      get().fetchAttendances()
      return { success: true, data }
    } catch (e: any) {
      set({ clocking: false })
      return { success: false, message: e.response?.data?.message || "Terjadi kesalahan saat clock in" }
    }
  },

  clockOut: async () => {
    set({ clocking: true })
    try {
      const res = await api.post("/attendance/clock-out")
      const data: Attendance = res.data.data
      set({ todayAttendance: data, clocking: false })
      get().fetchAttendances()
      return { success: true, data }
    } catch (e: any) {
      set({ clocking: false })
      return { success: false, message: e.response?.data?.message || "Terjadi kesalahan saat clock out" }
    }
  },
}))
