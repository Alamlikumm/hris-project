import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import Input from "../../components/ui/Input"

describe("Input", () => {
  it("renders input element", () => {
    render(<Input placeholder="Enter name" />)
    expect(screen.getByPlaceholderText("Enter name")).toBeInTheDocument()
  })

  it("renders label when provided", () => {
    render(<Input label="Full Name" />)
    expect(screen.getByText("Full Name")).toBeInTheDocument()
  })

  it("shows error message when provided", () => {
    render(<Input error="This field is required" />)
    expect(screen.getByText("This field is required")).toBeInTheDocument()
  })

  it("applies error border class when error exists", () => {
    render(<Input error="Error" />)
    expect(screen.getByRole("textbox").className).toContain("border-red-400")
  })

  it("applies default border class when no error", () => {
    render(<Input />)
    expect(screen.getByRole("textbox").className).toContain("border-gray-300")
  })

  it("forwards additional props to input", () => {
    render(<Input type="email" data-testid="email-input" />)
    expect(screen.getByTestId("email-input")).toHaveAttribute("type", "email")
  })
})
