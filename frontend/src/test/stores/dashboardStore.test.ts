import { describe, it, expect, beforeEach, vi } from "vitest"
import { useDashboardStore } from "../../stores/dashboardStore"
import type { DashboardStats } from "../../types"

vi.mock("../../services/api", () => ({
  default: { get: vi.fn() },
}))

const mockStats: DashboardStats = {
  total_employees: 10,
  present_today: 8,
  pending_leaves: 2,
  monthly_payroll: 50000000,
  attendance_chart: [],
}

describe("dashboardStore", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useDashboardStore.setState({ stats: null, loading: false })
  })

  it("starts with null stats", () => {
    expect(useDashboardStore.getState().stats).toBeNull()
  })

  it("fetches stats successfully", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn> }
    api.get.mockResolvedValue({ data: { data: mockStats } })

    const fetchPromise = useDashboardStore.getState().fetchStats()
    expect(useDashboardStore.getState().loading).toBe(true)
    await fetchPromise

    expect(useDashboardStore.getState().stats).toEqual(mockStats)
    expect(useDashboardStore.getState().loading).toBe(false)
  })

  it("handles fetch error gracefully", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn> }
    api.get.mockRejectedValue(new Error("Network error"))

    await useDashboardStore.getState().fetchStats()
    expect(useDashboardStore.getState().stats).toBeNull()
    expect(useDashboardStore.getState().loading).toBe(false)
  })
})
