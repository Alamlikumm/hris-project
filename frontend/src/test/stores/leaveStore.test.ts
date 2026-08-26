import { describe, it, expect, beforeEach, vi } from "vitest"
import { useLeaveStore } from "../../stores/leaveStore"

vi.mock("../../services/api", () => ({
  default: { get: vi.fn(), post: vi.fn() },
}))

describe("leaveStore", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useLeaveStore.setState({ leaves: [], loading: false, showForm: false, submitting: false })
  })

  it("toggles show form", () => {
    useLeaveStore.getState().setShowForm(true)
    expect(useLeaveStore.getState().showForm).toBe(true)
  })

  it("fetches leaves successfully", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn> }
    api.get.mockResolvedValue({ data: { data: [{ id: 1, type: "annual" }] } })

    await useLeaveStore.getState().fetchLeaves()
    expect(useLeaveStore.getState().leaves).toHaveLength(1)
    expect(useLeaveStore.getState().loading).toBe(false)
  })

  it("submits leave successfully", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn> }
    api.post.mockResolvedValue({ data: { success: true } })

    const result = await useLeaveStore.getState().submitLeave({
      type: "annual", start_date: "2026-08-01", end_date: "2026-08-03", reason: "Liburan",
    })
    expect(result).toBe(true)
    expect(useLeaveStore.getState().showForm).toBe(false)
  })

  it("handles submit failure", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn> }
    api.post.mockRejectedValue(new Error("Failed"))

    const result = await useLeaveStore.getState().submitLeave({
      type: "sick", start_date: "2026-08-01", end_date: "2026-08-01", reason: "Sakit",
    })
    expect(result).toBe(false)
    expect(useLeaveStore.getState().submitting).toBe(false)
  })
})
