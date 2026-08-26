import { render, screen, fireEvent } from "@testing-library/react"
import Pagination from "../../components/ui/Pagination"

describe("Pagination", () => {
  const meta = { current_page: 1, last_page: 5, per_page: 10, total: 50, from: 1, to: 10 }

  it("renders nothing when last_page <= 1", () => {
    const { container } = render(<Pagination meta={{ ...meta, last_page: 1 }} page={1} onPageChange={vi.fn()} />)
    expect(container.innerHTML).toBe("")
  })

  it("displays current page info", () => {
    render(<Pagination meta={meta} page={1} onPageChange={vi.fn()} />)
    expect(screen.getByText("Menampilkan 1 - 10 dari 50 data")).toBeInTheDocument()
  })

  it("disables prev button on first page", () => {
    render(<Pagination meta={meta} page={1} onPageChange={vi.fn()} />)
    expect(screen.getByText("Prev")).toBeDisabled()
  })

  it("disables next button on last page", () => {
    render(<Pagination meta={{ ...meta, current_page: 5 }} page={5} onPageChange={vi.fn()} />)
    expect(screen.getByText("Next")).toBeDisabled()
  })

  it("calls onPageChange with next page", () => {
    const onPageChange = vi.fn()
    render(<Pagination meta={meta} page={2} onPageChange={onPageChange} />)
    fireEvent.click(screen.getByText("Next"))
    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  it("calls onPageChange with prev page", () => {
    const onPageChange = vi.fn()
    render(<Pagination meta={{ ...meta, current_page: 3 }} page={3} onPageChange={onPageChange} />)
    fireEvent.click(screen.getByText("Prev"))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })
})
