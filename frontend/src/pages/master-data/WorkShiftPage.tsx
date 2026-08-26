import { useEffect, useState } from "react"
import { useWorkShiftStore } from "../../stores/workShiftStore"
import { usePermission } from "../../hooks/usePermission"
import Swal from "sweetalert2"
import Spinner from "../../components/ui/Spinner"
import EmptyState from "../../components/ui/EmptyState"
import Modal from "../../components/ui/Modal"
import Badge from "../../components/ui/Badge"
import type { WorkShift } from "../../types"

const emptyForm = { name: "", start_time: "", end_time: "", is_default: false }

export default function WorkShiftPage() {
  const { can, isAdmin } = usePermission()
  const shifts = useWorkShiftStore((s) => s.shifts)
  const loading = useWorkShiftStore((s) => s.loading)
  const fetchShifts = useWorkShiftStore((s) => s.fetchShifts)
  const createShift = useWorkShiftStore((s) => s.createShift)
  const updateShift = useWorkShiftStore((s) => s.updateShift)
  const deleteShift = useWorkShiftStore((s) => s.deleteShift)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<WorkShift | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const canManage = isAdmin() || can("manage-shifts")

  useEffect(() => { fetchShifts() }, [fetchShifts])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (shift: WorkShift) => {
    setEditing(shift)
    setForm({
      name: shift.name,
      start_time: shift.start_time.substring(0, 5),
      end_time: shift.end_time.substring(0, 5),
      is_default: shift.is_default,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const ok = editing
      ? await updateShift(editing.id, form)
      : await createShift(form)
    setSaving(false)

    if (ok) {
      setModalOpen(false)
      Swal.fire({ icon: "success", title: "Berhasil!", text: editing ? "Shift diperbarui" : "Shift ditambahkan", timer: 1500, showConfirmButton: false })
    }
  }

  const handleDelete = (shift: WorkShift) => {
    Swal.fire({
      title: "Hapus Shift?",
      text: `Yakin ingin menghapus "${shift.name}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
      reverseButtons: true,
    }).then(async (result) => {
      if (!result.isConfirmed) return
      const ok = await deleteShift(shift.id)
      if (ok) {
        Swal.fire({ icon: "success", title: "Berhasil!", text: "Shift berhasil dihapus", timer: 1500, showConfirmButton: false })
      }
    })
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Shift Kerja</h1>
        {canManage && (
          <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Tambah Shift
          </button>
        )}
      </div>

      {loading ? (
        <Spinner text="Memuat data..." className="py-12" />
      ) : shifts.length === 0 ? (
        <EmptyState
          icon={<svg className="size-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          title="Belum Ada Shift Kerja"
          description="Tambahkan shift kerja pertama Anda"
          action={canManage ? <button onClick={openCreate} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">+ Tambah Shift</button> : undefined}
        />
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Nama Shift</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Jam Masuk</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Jam Keluar</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                  {canManage && <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {shifts.map((shift) => (
                  <tr key={shift.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <svg className="size-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        {shift.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-800 dark:text-gray-100 font-mono whitespace-nowrap">{shift.start_time.substring(0, 5)}</td>
                    <td className="px-4 py-3 text-center text-gray-800 dark:text-gray-100 font-mono whitespace-nowrap">{shift.end_time.substring(0, 5)}</td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      {shift.is_default ? <Badge variant="green">Default</Badge> : <Badge variant="yellow">Alternatif</Badge>}
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => openEdit(shift)} className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs font-medium">
                            <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>Edit
                          </button>
                          <button onClick={() => handleDelete(shift)} className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-xs font-medium">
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
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Shift" : "Tambah Shift"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Shift <span className="text-red-500">*</span></label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition" placeholder="Contoh: Shift Pagi" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Jam Masuk <span className="text-red-500">*</span></label>
              <input type="time" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Jam Keluar <span className="text-red-500">*</span></label>
              <input type="time" required value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="is_default" checked={form.is_default} onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
              className="size-4 text-blue-600 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500" />
            <label htmlFor="is_default" className="text-sm font-medium text-gray-700 dark:text-gray-300">Jadikan sebagai shift default</label>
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
