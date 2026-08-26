import { create } from "zustand"
import api from "../services/api"
import type { Payroll, PaginatedResponse } from "../types"

interface PayrollState {
  payrolls: PaginatedResponse<Payroll>
  loading: boolean
  generating: boolean
  period: string
  page: number
  selectedPayroll: Payroll | null
  setPeriod: (period: string) => void
  setPage: (page: number) => void
  fetchPayrolls: () => Promise<void>
  generatePayroll: () => Promise<{ success: boolean; message?: string }>
  payPayroll: (id: number) => Promise<boolean>
  payAllPayrolls: () => Promise<{ success: boolean; message?: string }>
  deleteDraft: (id: number) => Promise<boolean>
  fetchPayrollDetail: (id: number) => Promise<void>
  clearSelected: () => void
  downloadPdf: (id: number, period: string, employeeName: string) => Promise<boolean>
}

const thisMonth = new Date().toISOString().slice(0, 7)

export const usePayrollStore = create<PayrollState>((set, get) => ({
  payrolls: { data: [] },
  loading: false,
  generating: false,
  period: thisMonth,
  page: 1,
  selectedPayroll: null,

  setPeriod: (period) => set({ period, page: 1 }),
  setPage: (page) => set({ page }),

  fetchPayrolls: async () => {
    const { period, page } = get()
    set({ loading: true })
    try {
      const res = await api.get("/payrolls", { params: { period, page, per_page: 10 } })
      set({ payrolls: res.data })
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },

  generatePayroll: async () => {
    const { period } = get()
    set({ generating: true })
    try {
      const res = await api.post("/payrolls/generate", { period })
      set({ generating: false })
      get().fetchPayrolls()
      return { success: true, message: res.data.message }
    } catch (error: any) {
      set({ generating: false })
      const message = error?.response?.data?.message || "Gagal generate payroll"
      return { success: false, message }
    }
  },

  payPayroll: async (id) => {
    try {
      await api.put(`/payrolls/${id}/pay`)
      get().fetchPayrolls()
      return true
    } catch { return false }
  },

  payAllPayrolls: async () => {
    const { period } = get()
    try {
      const res = await api.put("/payrolls/pay-all", { period })
      get().fetchPayrolls()
      return { success: true, message: res.data.message }
    } catch { return { success: false } }
  },

  deleteDraft: async (id) => {
    try {
      await api.delete(`/payrolls/${id}`)
      get().fetchPayrolls()
      return true
    } catch { return false }
  },

  fetchPayrollDetail: async (id) => {
    try {
      const res = await api.get(`/payrolls/${id}`)
      set({ selectedPayroll: res.data.data })
    } catch { /* ignore */ }
  },

  clearSelected: () => set({ selectedPayroll: null }),

  downloadPdf: async (id, period, employeeName) => {
    try {
      const res = await api.get(`/payrolls/${id}/pdf`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `payslip-${period}-${employeeName.replace(/ /g, '-')}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      return true
    } catch {
      return false
    }
  },
}))
