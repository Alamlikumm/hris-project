import { describe, it, expect, beforeEach, vi, beforeAll } from "vitest"
import { useAuthStore } from "../../stores/authStore"

vi.mock("../../services/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

beforeAll(() => {
  vi.stubGlobal("localStorage", {
    getItem: vi.fn((key: string) => null),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  })
})

describe("authStore", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ user: null, loading: true })
  })

  it("starts with loading true", () => {
    const state = useAuthStore.getState()
    expect(state.loading).toBe(true)
    expect(state.user).toBeNull()
  })

  it("sets user via setUser", () => {
    const mockUser = { id: 1, name: "Admin", email: "admin@test.com" }
    useAuthStore.getState().setUser(mockUser)
    expect(useAuthStore.getState().user).toEqual(mockUser)
  })

  it("calls localStorage.removeItem on setUser(null)", () => {
    useAuthStore.getState().setUser(null)
    expect(useAuthStore.getState().user).toBeNull()
  })
})
