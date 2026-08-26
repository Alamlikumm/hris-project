import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import Badge from "../../components/ui/Badge"

describe("Badge", () => {
  it("renders children", () => {
    render(<Badge>Aktif</Badge>)
    expect(screen.getByText("Aktif")).toBeInTheDocument()
  })

  it("applies default variant class", () => {
    render(<Badge>Default</Badge>)
    expect(screen.getByText("Default").className).toContain("bg-gray-100")
  })

  it("applies green variant class", () => {
    render(<Badge variant="green">Hadir</Badge>)
    expect(screen.getByText("Hadir").className).toContain("bg-green-100")
  })

  it("applies red variant class", () => {
    render(<Badge variant="red">Absen</Badge>)
    expect(screen.getByText("Absen").className).toContain("bg-red-100")
  })

  it("applies yellow variant class", () => {
    render(<Badge variant="yellow">Pending</Badge>)
    expect(screen.getByText("Pending").className).toContain("bg-yellow-100")
  })
})
