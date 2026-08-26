import { describe, it, expect, beforeEach, vi } from "vitest"
import { usePayrollStore } from "../../stores/payrollStore"

vi.mock("../../services/api", () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}))

describe("payrollStore", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    usePayrollStore.setState({ payrolls: { data: [] }, loading: false, generating: false, period: "2026-07", page: 1 })
  })

  it("sets period and resets page", () => {
    usePayrollStore.getState().setPeriod("2026-08")
    expect(usePayrollStore.getState().period).toBe("2026-08")
    expect(usePayrollStore.getState().page).toBe(1)
  })

  it("sets page", () => {
    usePayrollStore.getState().setPage(3)
    expect(usePayrollStore.getState().page).toBe(3)
  })

  it("fetches payrolls successfully", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> }
    api.get.mockResolvedValue({ data: { data: [{ id: 1, period: "2026-07" }] } })

    await usePayrollStore.getState().fetchPayrolls()
    expect(usePayrollStore.getState().payrolls.data).toHaveLength(1)
    expect(usePayrollStore.getState().loading).toBe(false)
  })

  it("generates payroll successfully", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> }
    api.post.mockResolvedValue({ data: { message: "Payroll generated" } })

    const result = await usePayrollStore.getState().generatePayroll()
    expect(result.success).toBe(true)
    expect(result.message).toBe("Payroll generated")
  })
})
