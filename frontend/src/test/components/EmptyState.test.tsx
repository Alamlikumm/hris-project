import { render, screen } from "@testing-library/react"
import EmptyState from "../../components/ui/EmptyState"

describe("EmptyState", () => {
  it("renders title when provided", () => {
    render(<EmptyState title="No data found" />)
    expect(screen.getByText("No data found")).toBeInTheDocument()
  })

  it("renders description when provided", () => {
    render(<EmptyState description="There are no items to display" />)
    expect(screen.getByText("There are no items to display")).toBeInTheDocument()
  })

  it("renders action when provided", () => {
    render(<EmptyState action={<button>Add Item</button>} />)
    expect(screen.getByText("Add Item")).toBeInTheDocument()
  })

  it("renders icon when provided", () => {
    render(<EmptyState icon={<span data-testid="test-icon">Icon</span>} />)
    expect(screen.getByTestId("test-icon")).toBeInTheDocument()
  })
})
