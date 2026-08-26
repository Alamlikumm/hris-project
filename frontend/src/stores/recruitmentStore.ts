import { create } from "zustand"
import api from "../services/api"
import type { JobVacancy, Applicant } from "../types"

interface RecruitmentState {
  vacancies: { data: JobVacancy[]; meta?: any }
  applicants: { data: Applicant[]; meta?: any }
  loading: boolean
  fetchVacancies: (params?: Record<string, any>) => Promise<void>
  fetchApplicants: (params?: Record<string, any>) => Promise<void>
  createVacancy: (data: any) => Promise<{ success: boolean; message?: string }>
  updateVacancy: (id: number, data: any) => Promise<boolean>
  deleteVacancy: (id: number) => Promise<boolean>
  createApplicant: (data: any) => Promise<{ success: boolean; message?: string }>
  updateApplicantStatus: (id: number, data: any) => Promise<boolean>
  deleteApplicant: (id: number) => Promise<boolean>
}

export const useRecruitmentStore = create<RecruitmentState>((set, get) => ({
  vacancies: { data: [] },
  applicants: { data: [] },
  loading: false,

  fetchVacancies: async (params = {}) => {
    set({ loading: true })
    try {
      const res = await api.get("/recruitment/vacancies", { params })
      set({ vacancies: res.data })
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },

  fetchApplicants: async (params = {}) => {
    set({ loading: true })
    try {
      const res = await api.get("/recruitment/applicants", { params })
      set({ applicants: res.data })
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },

  createVacancy: async (data) => {
    try {
      const res = await api.post("/recruitment/vacancies", data)
      get().fetchVacancies()
      return { success: true, message: res.data.message }
    } catch { return { success: false } }
  },

  updateVacancy: async (id, data) => {
    try {
      await api.put(`/recruitment/vacancies/${id}`, data)
      get().fetchVacancies()
      return true
    } catch { return false }
  },

  deleteVacancy: async (id) => {
    try {
      await api.delete(`/recruitment/vacancies/${id}`)
      get().fetchVacancies()
      return true
    } catch { return false }
  },

  createApplicant: async (data) => {
    try {
      const res = await api.post("/recruitment/applicants", data)
      get().fetchApplicants()
      return { success: true, message: res.data.message }
    } catch { return { success: false } }
  },

  updateApplicantStatus: async (id, data) => {
    try {
      await api.put(`/recruitment/applicants/${id}/status`, data)
      get().fetchApplicants()
      return true
    } catch { return false }
  },

  deleteApplicant: async (id) => {
    try {
      await api.delete(`/recruitment/applicants/${id}`)
      get().fetchApplicants()
      return true
    } catch { return false }
  },
}))
