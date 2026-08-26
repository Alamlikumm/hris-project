import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import Card from "../../components/ui/Card"

describe("Card", () => {
  it("renders children", () => {
    render(<Card><p>Content</p></Card>)
    expect(screen.getByText("Content")).toBeInTheDocument()
  })

  it("has padding by default", () => {
    const { container } = render(<Card>Content</Card>)
    expect(container.firstChild?.className).toContain("p-5")
  })

  it("removes padding when padding=false", () => {
    const { container } = render(<Card padding={false}>Content</Card>)
    expect(container.firstChild?.className).not.toContain("p-5")
  })
})
