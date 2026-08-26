import { describe, it, expect, beforeEach, vi } from "vitest"
import { useEmployeeStore, useEmployeeFormStore } from "../../stores/employeeStore"
import type { Employee } from "../../types"

vi.mock("../../services/api", () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}))

const mockEmployees = {
  data: [
    { id: 1, employee_id: "EMP-001", first_name: "John", last_name: "Doe", hire_date: "2026-01-15", status: "active" },
  ],
}

describe("employeeStore", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useEmployeeStore.setState({
      employees: { data: [] }, departments: [], positions: [],
      loading: false, search: "", page: 1,
    })
  })

  it("sets search and resets page", () => {
    useEmployeeStore.getState().setSearch("John")
    expect(useEmployeeStore.getState().search).toBe("John")
    expect(useEmployeeStore.getState().page).toBe(1)
  })

  it("fetches employees successfully", async () => {
    const api = (await import("../../services/api")).default
    api.get.mockResolvedValue({ data: mockEmployees })

    await useEmployeeStore.getState().fetchEmployees()
    expect(useEmployeeStore.getState().employees.data).toHaveLength(1)
    expect(useEmployeeStore.getState().loading).toBe(false)
  })

  it("fetches references successfully", async () => {
    const api = (await import("../../services/api")).default
    api.get.mockResolvedValue({ data: { data: [{ id: 1, name: "IT", code: "IT" }] } })

    await useEmployeeStore.getState().fetchReferences()
    expect(useEmployeeStore.getState().departments).toHaveLength(1)
  })

  it("deletes employee successfully", async () => {
    const api = (await import("../../services/api")).default
    api.delete.mockResolvedValue({})

    const result = await useEmployeeStore.getState().deleteEmployee(1)
    expect(result).toBe(true)
  })
})

describe("employeeFormStore", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useEmployeeFormStore.setState({
      form: {
        employee_id: "", first_name: "", last_name: "", email: "",
        phone: "", address: "", hire_date: "",
        department_id: "", position_id: "", status: "active",
      },
      errors: {}, loading: false, fetchLoading: false,
    })
  })

  it("resets form for new employee", () => {
    useEmployeeFormStore.getState().resetForm(false)
    const form = useEmployeeFormStore.getState().form
    expect(form.first_name).toBe("")
    expect(form.status).toBe("active")
  })

  it("updates form fields", () => {
    useEmployeeFormStore.getState().setForm({ first_name: "Alice", last_name: "Smith" })
    const form = useEmployeeFormStore.getState().form
    expect(form.first_name).toBe("Alice")
    expect(form.last_name).toBe("Smith")
  })

  it("sets form from existing employee", () => {
    const emp = {
      id: 1, employee_id: "EMP-001", first_name: "John", last_name: "Doe",
      hire_date: "2026-01-15", status: "active", phone: "081234", address: "Jakarta",
      user: { id: 1, name: "John", email: "john@test.com" },
      department: { id: 1, name: "IT", code: "IT" },
      position: { id: 1, name: "Dev", code: "DEV", salary_min: 5, salary_max: 10 },
    } as Employee

    useEmployeeFormStore.getState().setFormFromEmployee(emp)
    const form = useEmployeeFormStore.getState().form
    expect(form.first_name).toBe("John")
    expect(form.email).toBe("john@test.com")
    expect(form.department_id).toBe("1")
    expect(form.position_id).toBe("1")
  })
})
