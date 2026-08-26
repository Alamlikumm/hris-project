import { create } from "zustand"
import api from "../services/api"
import type { Employee, Department, Position, EmployeeFormData, PaginatedResponse } from "../types"

interface EmployeeState {
  employees: PaginatedResponse<Employee>
  departments: Department[]
  positions: Position[]
  loading: boolean
  search: string
  page: number
  setSearch: (search: string) => void
  setPage: (page: number) => void
  fetchEmployees: () => Promise<void>
  fetchReferences: () => Promise<void>
  deleteEmployee: (id: number) => Promise<boolean>
}

export const useEmployeeStore = create<EmployeeState>((set, get) => ({
  employees: { data: [] },
  departments: [],
  positions: [],
  loading: false,
  search: "",
  page: 1,

  setSearch: (search) => set({ search, page: 1 }),
  setPage: (page) => set({ page }),

  fetchEmployees: async () => {
    const { search, page } = get()
    set({ loading: true })
    try {
      const res = await api.get("/employees", { params: { search, page, per_page: 10 } })
      set({ employees: res.data })
    } catch { /* ignore */ }
    finally { set({ loading: false }) }
  },

  fetchReferences: async () => {
    try {
      const [deptRes, posRes] = await Promise.all([api.get("/departments"), api.get("/positions")])
      set({ departments: deptRes.data.data || [], positions: posRes.data.data || [] })
    } catch { /* ignore */ }
  },

  deleteEmployee: async (id) => {
    try {
      await api.delete(`/employees/${id}`)
      get().fetchEmployees()
      return true
    } catch {
      return false
    }
  },
}))

export const useEmployeeFormStore = create<{
  form: EmployeeFormData
  errors: Record<string, string>
  loading: boolean
  fetchLoading: boolean
  setForm: (form: Partial<EmployeeFormData>) => void
  setErrors: (errors: Record<string, string>) => void
  setLoading: (loading: boolean) => void
  setFetchLoading: (loading: boolean) => void
  resetForm: (isEdit: boolean) => void
  setFormFromEmployee: (emp: Employee) => void
}>((set) => ({
  form: {
    employee_id: "", first_name: "", last_name: "", email: "",
    phone: "", address: "", hire_date: "",
    department_id: "", position_id: "", status: "active",
  },
  errors: {},
  loading: false,
  fetchLoading: false,

  setForm: (partial) => set((state) => ({ form: { ...state.form, ...partial } })),
  setErrors: (errors) => set({ errors }),
  setLoading: (loading) => set({ loading }),
  setFetchLoading: (loading) => set({ fetchLoading: loading }),

  resetForm: (isEdit) =>
    set({
      form: {
        employee_id: "", first_name: "", last_name: "", email: "",
        phone: "", address: "", hire_date: "",
        department_id: "", position_id: "", status: isEdit ? "active" : "active",
      },
      errors: {},
    }),

  setFormFromEmployee: (emp) =>
    set({
      form: {
        employee_id: emp.employee_id || "",
        first_name: emp.first_name || "",
        last_name: emp.last_name || "",
        email: emp.user?.email || "",
        phone: emp.phone || "",
        address: emp.address || "",
        hire_date: emp.hire_date || "",
        department_id: emp.department?.id?.toString() || "",
        position_id: emp.position?.id?.toString() || "",
        status: emp.status || "active",
      },
    }),
}))
