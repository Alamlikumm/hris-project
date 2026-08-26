import { render, screen } from "@testing-library/react"
import Avatar from "../../components/ui/Avatar"

describe("Avatar", () => {
  it("renders initials from name", () => {
    render(<Avatar name="John Doe" />)
    expect(screen.getByText("JD")).toBeInTheDocument()
  })

  it("renders single initial for one word name", () => {
    render(<Avatar name="Admin" />)
    expect(screen.getByText("A")).toBeInTheDocument()
  })

  it("renders default initial for empty name", () => {
    render(<Avatar name="" />)
    expect(screen.getByText("U")).toBeInTheDocument()
  })

  it("applies size classes", () => {
    const { rerender } = render(<Avatar name="Test User" size="sm" />)
    expect(screen.getByText("TU").className).toContain("w-6")

    rerender(<Avatar name="Test User" size="lg" />)
    expect(screen.getByText("TU").className).toContain("w-10")
  })
})
