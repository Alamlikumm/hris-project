import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import Spinner from "../../components/ui/Spinner"

describe("Spinner", () => {
  it("renders with text", () => {
    render(<Spinner text="Memuat..." />)
    expect(screen.getByText("Memuat...")).toBeInTheDocument()
  })

  it("renders spinner SVG", () => {
    render(<Spinner />)
    expect(document.querySelector(".animate-spin")).toBeInTheDocument()
  })

  it("applies size classes", () => {
    render(<Spinner size="lg" />)
    expect(document.querySelector(".h-12")).toBeInTheDocument()
  })

  it("applies custom className", () => {
    render(<Spinner className="my-custom-class" />)
    expect(document.querySelector(".my-custom-class")).toBeInTheDocument()
  })
})
