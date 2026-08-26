import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import Button from "../../components/ui/Button"

describe("Button", () => {
  it("renders children", () => {
    render(<Button>Klik Saya</Button>)
    expect(screen.getByRole("button", { name: /klik saya/i })).toBeInTheDocument()
  })

  it("calls onClick when clicked", async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Klik</Button>)
    await userEvent.click(screen.getByRole("button"))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("shows spinner when loading", () => {
    render(<Button loading>Loading</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
    expect(document.querySelector(".animate-spin")).toBeInTheDocument()
  })

  it("disables button when disabled prop is true", () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
  })

  it("applies variant classes", () => {
    render(<Button variant="danger">Hapus</Button>)
    const btn = screen.getByRole("button")
    expect(btn.className).toContain("bg-red-600")
  })

  it("applies size classes", () => {
    render(<Button size="sm">Kecil</Button>)
    const btn = screen.getByRole("button")
    expect(btn.className).toContain("px-3")
  })
})
