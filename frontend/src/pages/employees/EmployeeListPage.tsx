import { useEffect } from "react"
import { Link } from "react-router-dom"
import { useEmployeeStore } from "../../stores/employeeStore"
import { usePermission } from "../../hooks/usePermission"
import Swal from "sweetalert2"
import Spinner from "../../components/ui/Spinner"
import EmptyState from "../../components/ui/EmptyState"
import Pagination from "../../components/ui/Pagination"
import Badge from "../../components/ui/Badge"
import Avatar from "../../components/ui/Avatar"
import type { Employee } from "../../types"

export default function EmployeeListPage() {
  const { can } = usePermission()
  const employees = useEmployeeStore((s) => s.employees)
  const loading = useEmployeeStore((s) => s.loading)
  const search = useEmployeeStore((s) => s.search)
  const page = useEmployeeStore((s) => s.page)
  const setSearch = useEmployeeStore((s) => s.setSearch)
  const setPage = useEmployeeStore((s) => s.setPage)
  const fetchEmployees = useEmployeeStore((s) => s.fetchEmployees)
  const deleteEmployee = useEmployeeStore((s) => s.deleteEmployee)

  useEffect(() => {
    const timer = setTimeout(() => fetchEmployees(), 500)
    return () => clearTimeout(timer)
  }, [search, page, fetchEmployees])

  const handleDelete = (emp: Employee) => {
    Swal.fire({
      title: "Hapus Karyawan?",
      text: `Yakin ingin menghapus ${emp.full_name}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
      reverseButtons: true,
    }).then(async (result) => {
      if (!result.isConfirmed) return
      const ok = await deleteEmployee(emp.id)
      if (ok) {
        Swal.fire({ icon: "success", title: "Berhasil!", text: "Karyawan berhasil dihapus", timer: 1500, showConfirmButton: false })
      } else {
        Swal.fire({ icon: "error", title: "Gagal!", text: "Gagal menghapus karyawan", confirmButtonColor: "#dc2626" })
      }
    })
  }

  const statusBadge = (status: string) => {
    if (status === "active") return <Badge variant="green">Aktif</Badge>
    if (status === "inactive") return <Badge variant="yellow">Nonaktif</Badge>
    return <Badge variant="red">Resign</Badge>
  }

  const handleExport = () => {
    if (!employees?.data?.length) return
    const headers = ["NIP", "Nama Lengkap", "Email", "Telepon", "Departemen", "Jabatan", "Status", "Tanggal Masuk"]
    const csvData = employees.data.map((e) => [
      e.employee_id,
      e.full_name,
      e.email,
      e.phone || "",
      e.department?.name || "",
      e.position?.name || "",
      e.status,
      e.hire_date || ""
    ].map(v => `"${v}"`).join(","))
    
    const csvContent = [headers.join(","), ...csvData].join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `data_karyawan_${new Date().toISOString().split("T")[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Data Karyawan</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition">
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export CSV
          </button>
          {can("create-employees") && (
            <Link to="/employees/new" className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Tambah Karyawan
            </Link>
          )}
        </div>
      </div>

      <div className="mb-4">
        <div className="relative max-w-md">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input type="text" placeholder="Cari NIP, nama..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" />
        </div>
      </div>

      {loading ? (
        <Spinner text="Memuat data..." className="py-12" />
      ) : employees?.data?.length === 0 ? (
        <EmptyState
          icon={
            <svg className="size-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
          title="Belum Ada Karyawan"
          description="Tambahkan karyawan pertama Anda"
          action={<Link to="/employees/new" className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">+ Tambah Karyawan</Link>}
        />
      ) : (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">NIP</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Nama</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden md:table-cell">Departemen</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden lg:table-cell">Jabatan</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                    {(can("edit-employees") || can("delete-employees")) && (
                      <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Aksi</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {employees.data.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                      <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100 whitespace-nowrap">{emp.employee_id}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Avatar name={`${emp.first_name} ${emp.last_name}`} size="sm" />
                          <div>
                            <p className="font-medium text-gray-800 dark:text-gray-100">{emp.full_name}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500">{emp.phone || "-"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell whitespace-nowrap text-gray-900 dark:text-gray-100">{emp.department?.name || "-"}</td>
                      <td className="px-4 py-3 hidden lg:table-cell whitespace-nowrap text-gray-900 dark:text-gray-100">{emp.position?.name || "-"}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{statusBadge(emp.status)}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {can("edit-employees") && (
                            <Link to={`/employees/${emp.id}/edit`} className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs font-medium">
                              <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>Edit
                            </Link>
                          )}
                          {can("delete-employees") && (
                            <button onClick={() => handleDelete(emp)} className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-xs font-medium">
                              <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination meta={employees.meta} page={page} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
