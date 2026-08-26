import { useEffect, useState } from "react"
import { useDepartmentStore } from "../../stores/departmentStore"
import { usePermission } from "../../hooks/usePermission"
import Swal from "sweetalert2"
import Spinner from "../../components/ui/Spinner"
import EmptyState from "../../components/ui/EmptyState"
import Modal from "../../components/ui/Modal"
import Badge from "../../components/ui/Badge"
import type { Department } from "../../types"

const emptyForm = { name: "", code: "", description: "" }

export default function DepartmentPage() {
  const { can, isAdmin } = usePermission()
  const departments = useDepartmentStore((s) => s.departments)
  const loading = useDepartmentStore((s) => s.loading)
  const fetchDepartments = useDepartmentStore((s) => s.fetchDepartments)
  const createDepartment = useDepartmentStore((s) => s.createDepartment)
  const updateDepartment = useDepartmentStore((s) => s.updateDepartment)
  const deleteDepartment = useDepartmentStore((s) => s.deleteDepartment)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const canManage = isAdmin() || can("manage-departments")

  useEffect(() => { fetchDepartments() }, [fetchDepartments])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (dept: Department) => {
    setEditing(dept)
    setForm({ name: dept.name, code: dept.code, description: dept.description || "" })
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const ok = editing
      ? await updateDepartment(editing.id, form)
      : await createDepartment(form)
    setSaving(false)

    if (ok) {
      setModalOpen(false)
      Swal.fire({ icon: "success", title: "Berhasil!", text: editing ? "Departemen diperbarui" : "Departemen ditambahkan", timer: 1500, showConfirmButton: false })
    }
  }

  const handleDelete = (dept: Department) => {
    Swal.fire({
      title: "Hapus Departemen?",
      text: `Yakin ingin menghapus "${dept.name}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
      reverseButtons: true,
    }).then(async (result) => {
      if (!result.isConfirmed) return
      const ok = await deleteDepartment(dept.id)
      if (ok) {
        Swal.fire({ icon: "success", title: "Berhasil!", text: "Departemen berhasil dihapus", timer: 1500, showConfirmButton: false })
      }
    })
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Departemen</h1>
        {canManage && (
          <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Tambah Departemen
          </button>
        )}
      </div>

      {loading ? (
        <Spinner text="Memuat data..." className="py-12" />
      ) : departments.length === 0 ? (
        <EmptyState
          icon={<svg className="size-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
          title="Belum Ada Departemen"
          description="Tambahkan departemen pertama Anda"
          action={canManage ? <button onClick={openCreate} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">+ Tambah Departemen</button> : undefined}
        />
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Kode</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Nama Departemen</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden md:table-cell">Deskripsi</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Karyawan</th>
                  {canManage && <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {departments.map((dept) => (
                  <tr key={dept.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-800 dark:text-gray-100 whitespace-nowrap">
                      <Badge variant="blue">{dept.code}</Badge>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100 whitespace-nowrap">{dept.name}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden md:table-cell max-w-xs truncate">{dept.description || "-"}</td>
                    <td className="px-4 py-3 text-center text-gray-800 dark:text-gray-100">
                      <span className="inline-flex items-center justify-center min-w-[28px] h-7 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-semibold">{dept.employees_count ?? 0}</span>
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => openEdit(dept)} className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs font-medium">
                            <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>Edit
                          </button>
                          <button onClick={() => handleDelete(dept)} className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-xs font-medium">
                            <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>Hapus
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Form */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Departemen" : "Tambah Departemen"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Departemen <span className="text-red-500">*</span></label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition" placeholder="Contoh: IT Department" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kode <span className="text-red-500">*</span></label>
            <input type="text" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition font-mono" placeholder="Contoh: IT" maxLength={20} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deskripsi</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition resize-none" placeholder="Deskripsi singkat departemen..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition">Batal</button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition">
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
