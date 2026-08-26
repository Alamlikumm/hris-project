import { describe, it, expect } from "vitest"
import { leaveSchema } from "../../lib/schemas"

const validLeave = {
  type: "annual" as const,
  start_date: "2026-08-01",
  end_date: "2026-08-03",
  reason: "Cuti tahunan",
}

describe("leaveSchema", () => {
  it("accepts valid leave", () => {
    const result = leaveSchema.safeParse(validLeave)
    expect(result.success).toBe(true)
  })

  it("rejects empty start_date", () => {
    const result = leaveSchema.safeParse({ ...validLeave, start_date: "" })
    expect(result.success).toBe(false)
  })

  it("rejects empty end_date", () => {
    const result = leaveSchema.safeParse({ ...validLeave, end_date: "" })
    expect(result.success).toBe(false)
  })

  it("rejects empty reason", () => {
    const result = leaveSchema.safeParse({ ...validLeave, reason: "" })
    expect(result.success).toBe(false)
  })

  it("rejects end_date before start_date", () => {
    const result = leaveSchema.safeParse({
      ...validLeave,
      start_date: "2026-08-05",
      end_date: "2026-08-03",
    })
    expect(result.success).toBe(false)
  })

  it("accepts same start and end date", () => {
    const result = leaveSchema.safeParse({
      ...validLeave,
      start_date: "2026-08-03",
      end_date: "2026-08-03",
    })
    expect(result.success).toBe(true)
  })

  it("validates all leave types", () => {
    const types = ["annual", "sick", "personal", "maternity", "other"] as const
    for (const type of types) {
      const result = leaveSchema.safeParse({ ...validLeave, type })
      expect(result.success).toBe(true)
    }
  })

  it("rejects invalid leave type", () => {
    const result = leaveSchema.safeParse({ ...validLeave, type: "invalid" })
    expect(result.success).toBe(false)
  })
})
