import { render, screen, fireEvent } from "@testing-library/react"
import Modal from "../../components/ui/Modal"

describe("Modal", () => {
  it("renders nothing when closed", () => {
    const { container } = render(<Modal isOpen={false} onClose={vi.fn()}><p>Content</p></Modal>)
    expect(container.innerHTML).toBe("")
  })

  it("renders content when open", () => {
    render(<Modal isOpen={true} onClose={vi.fn()}><p>Modal Content</p></Modal>)
    expect(screen.getByText("Modal Content")).toBeInTheDocument()
  })

  it("renders title when provided", () => {
    render(<Modal isOpen={true} onClose={vi.fn()} title="My Modal"><p>Content</p></Modal>)
    expect(screen.getByText("My Modal")).toBeInTheDocument()
  })

  it("calls onClose when clicking close button", () => {
    const onClose = vi.fn()
    render(<Modal isOpen={true} onClose={onClose} title="Modal Title"><p>Content</p></Modal>)
    const buttons = screen.getAllByRole("button")
    fireEvent.click(buttons[0])
    expect(onClose).toHaveBeenCalled()
  })
})
