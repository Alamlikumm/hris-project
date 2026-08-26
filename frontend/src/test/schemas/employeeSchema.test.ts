import { describe, it, expect } from "vitest"
import { employeeFormSchema } from "../../lib/schemas"

const validEmployee = {
  first_name: "John",
  last_name: "Doe",
  hire_date: "2026-01-15",
  email: "john@example.com",
}

describe("employeeFormSchema", () => {
  it("accepts valid employee with minimum fields", () => {
    const result = employeeFormSchema.safeParse(validEmployee)
    expect(result.success).toBe(true)
  })

  it("accepts employee with all fields", () => {
    const result = employeeFormSchema.safeParse({
      ...validEmployee,
      employee_id: "TECH-2026-0001",
      phone: "081234567890",
      address: "Jl. Test No. 123",
      department_id: "1",
      position_id: "2",
      status: "active",
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty first_name", () => {
    const result = employeeFormSchema.safeParse({ ...validEmployee, first_name: "" })
    expect(result.success).toBe(false)
  })

  it("rejects empty last_name", () => {
    const result = employeeFormSchema.safeParse({ ...validEmployee, last_name: "" })
    expect(result.success).toBe(false)
  })

  it("rejects empty hire_date", () => {
    const result = employeeFormSchema.safeParse({ ...validEmployee, hire_date: "" })
    expect(result.success).toBe(false)
  })

  it("accepts employee without email (edit mode)", () => {
    const result = employeeFormSchema.safeParse({
      first_name: "John",
      last_name: "Doe",
      hire_date: "2026-01-15",
    })
    expect(result.success).toBe(true)
  })
})
