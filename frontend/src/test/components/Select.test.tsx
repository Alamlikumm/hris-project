import { render, screen } from "@testing-library/react"
import Select from "../../components/ui/Select"

describe("Select", () => {
  const options = [
    { value: "1", label: "Option 1" },
    { value: "2", label: "Option 2" },
  ]

  it("renders select element with options", () => {
    render(<Select options={options} />)
    expect(screen.getByRole("combobox")).toBeInTheDocument()
    expect(screen.getByText("Option 1")).toBeInTheDocument()
    expect(screen.getByText("Option 2")).toBeInTheDocument()
  })

  it("renders label when provided", () => {
    render(<Select label="Department" options={options} />)
    expect(screen.getByText("Department")).toBeInTheDocument()
  })

  it("shows placeholder when provided", () => {
    render(<Select options={options} placeholder="Select an option" />)
    expect(screen.getByText("Select an option")).toBeInTheDocument()
  })

  it("shows error message when provided", () => {
    render(<Select options={options} error="Required" />)
    expect(screen.getByText("Required")).toBeInTheDocument()
  })

  it("applies error border when error exists", () => {
    render(<Select options={options} error="Error" />)
    expect(screen.getByRole("combobox").className).toContain("border-red-400")
  })
})
