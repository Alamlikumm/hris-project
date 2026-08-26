import { describe, it, expect, beforeEach } from "vitest"
import { useUIStore } from "../../stores/uiStore"

describe("uiStore", () => {
  beforeEach(() => {
    useUIStore.setState({ sidebarOpen: false, toasts: [] })
  })

  it("starts with sidebar closed", () => {
    expect(useUIStore.getState().sidebarOpen).toBe(false)
  })

  it("toggles sidebar", () => {
    useUIStore.getState().toggleSidebar()
    expect(useUIStore.getState().sidebarOpen).toBe(true)
    useUIStore.getState().toggleSidebar()
    expect(useUIStore.getState().sidebarOpen).toBe(false)
  })

  it("sets sidebar open state", () => {
    useUIStore.getState().setSidebarOpen(true)
    expect(useUIStore.getState().sidebarOpen).toBe(true)
    useUIStore.getState().setSidebarOpen(false)
    expect(useUIStore.getState().sidebarOpen).toBe(false)
  })

  it("adds toast", () => {
    useUIStore.getState().addToast({ type: "success", title: "Berhasil" })
    const toasts = useUIStore.getState().toasts
    expect(toasts).toHaveLength(1)
    expect(toasts[0].title).toBe("Berhasil")
    expect(toasts[0].type).toBe("success")
  })

  it("removes toast", () => {
    useUIStore.getState().addToast({ type: "info", title: "Info" })
    const id = useUIStore.getState().toasts[0].id
    useUIStore.getState().removeToast(id)
    expect(useUIStore.getState().toasts).toHaveLength(0)
  })

  it("adds multiple toasts", () => {
    useUIStore.getState().addToast({ type: "success", title: "Satu" })
    useUIStore.getState().addToast({ type: "error", title: "Dua" })
    expect(useUIStore.getState().toasts).toHaveLength(2)
  })
})
