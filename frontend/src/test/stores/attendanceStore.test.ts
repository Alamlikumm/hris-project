import { describe, it, expect, beforeEach, vi, afterEach } from "vitest"
import { useAttendanceStore } from "../../stores/attendanceStore"
import type { Attendance } from "../../types"

vi.mock("../../services/api", () => ({
  default: { get: vi.fn(), post: vi.fn() },
}))

const mockAttendances: Attendance[] = [
  {
    id: 1, employee_id: 1, date: "2026-07-01",
    clock_in: "08:00:00", clock_out: "17:00:00",
    status: "present", notes: null,
  },
]

describe("attendanceStore", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAttendanceStore.setState({ attendances: [], loading: false, clocking: false, todayAttendance: null, month: "2026-07" })
  })

  it("sets month value", () => {
    useAttendanceStore.getState().setMonth("2026-08")
    expect(useAttendanceStore.getState().month).toBe("2026-08")
  })

  it("fetches attendances successfully", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn> }
    api.get.mockResolvedValue({ data: { data: mockAttendances } })

    const fetchPromise = useAttendanceStore.getState().fetchAttendances()
    expect(useAttendanceStore.getState().loading).toBe(true)
    await fetchPromise

    expect(useAttendanceStore.getState().attendances).toHaveLength(1)
    expect(useAttendanceStore.getState().loading).toBe(false)
  })

  it("handles clock in successfully", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn> }
    api.post.mockResolvedValue({ data: { data: mockAttendances[0] } })
    api.get.mockResolvedValue({ data: { data: mockAttendances } })

    const result = await useAttendanceStore.getState().clockIn()
    expect(result.success).toBe(true)
    expect(result.data).toEqual(mockAttendances[0])
  })

  it("handles clock in failure", async () => {
    const api = (await import("../../services/api")).default as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn> }
    api.post.mockRejectedValue(new Error("Failed"))

    const result = await useAttendanceStore.getState().clockIn()
    expect(result.success).toBe(false)
  })
})
