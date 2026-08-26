import { render, screen, fireEvent } from "@testing-library/react"
import Table from "../../components/ui/Table"

describe("Table", () => {
  const columns = [
    { key: "name", header: "Name", render: (item: { name: string }) => item.name },
    { key: "role", header: "Role", render: (item: { role: string }) => item.role },
  ]

  const data = [
    { id: 1, name: "Alice", role: "Developer" },
    { id: 2, name: "Bob", role: "Designer" },
  ]

  it("renders headers and data", () => {
    render(<Table columns={columns} data={data} />)
    expect(screen.getByText("Name")).toBeInTheDocument()
    expect(screen.getByText("Role")).toBeInTheDocument()
    expect(screen.getByText("Alice")).toBeInTheDocument()
    expect(screen.getByText("Bob")).toBeInTheDocument()
  })

  it("shows empty message when no data", () => {
    render(<Table columns={columns} data={[]} emptyMessage="No records" />)
    expect(screen.getByText("No records")).toBeInTheDocument()
  })

  it("shows default empty message", () => {
    render(<Table columns={columns} data={[]} />)
    expect(screen.getByText("Tidak ada data")).toBeInTheDocument()
  })

  it("calls onRowClick when clicking a row", () => {
    const onRowClick = vi.fn()
    render(<Table columns={columns} data={data} onRowClick={onRowClick} />)
    fireEvent.click(screen.getByText("Alice").closest("tr")!)
    expect(onRowClick).toHaveBeenCalledWith(data[0])
  })
})
