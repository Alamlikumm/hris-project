import { useEffect, useState } from "react"
import { useSalaryComponentStore } from "../../stores/salaryComponentStore"
import { usePermission } from "../../hooks/usePermission"
import Swal from "sweetalert2"
import Spinner from "../../components/ui/Spinner"
import EmptyState from "../../components/ui/EmptyState"
import Modal from "../../components/ui/Modal"
import Badge from "../../components/ui/Badge"
import type { SalaryComponent } from "../../types"

const emptyForm = { name: "", type: "allowance" as "allowance" | "deduction", amount: "", is_percentage: false, is_taxable: true }

export default function SalaryComponentPage() {
  const { can, isAdmin } = usePermission()
  const components = useSalaryComponentStore((s) => s.components)
  const loading = useSalaryComponentStore((s) => s.loading)
  const fetchComponents = useSalaryComponentStore((s) => s.fetchComponents)
  const createComponent = useSalaryComponentStore((s) => s.createComponent)
  const updateComponent = useSalaryComponentStore((s) => s.updateComponent)
  const deleteComponent = useSalaryComponentStore((s) => s.deleteComponent)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<SalaryComponent | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const canManage = isAdmin() || can("manage-salary-components")

  useEffect(() => { fetchComponents() }, [fetchComponents])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (comp: SalaryComponent) => {
    setEditing(comp)
    setForm({
      name: comp.name,
      type: comp.type,
      amount: comp.amount.toString(),
      is_percentage: comp.is_percentage,
      is_taxable: comp.is_taxable,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name,
      type: form.type,
      amount: Number(form.amount),
      is_percentage: form.is_percentage,
      is_taxable: form.is_taxable,
    }
    const ok = editing
      ? await updateComponent(editing.id, payload)
      : await createComponent(payload)
    setSaving(false)

    if (ok) {
      setModalOpen(false)
      Swal.fire({ icon: "success", title: "Berhasil!", text: editing ? "Komponen gaji diperbarui" : "Komponen gaji ditambahkan", timer: 1500, showConfirmButton: false })
    }
  }

  const handleDelete = (comp: SalaryComponent) => {
    Swal.fire({
      title: "Hapus Komponen Gaji?",
      text: `Yakin ingin menghapus "${comp.name}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
      reverseButtons: true,
    }).then(async (result) => {
      if (!result.isConfirmed) return
      const ok = await deleteComponent(comp.id)
      if (ok) {
        Swal.fire({ icon: "success", title: "Berhasil!", text: "Komponen gaji berhasil dihapus", timer: 1500, showConfirmButton: false })
      }
    })
  }

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(val)

  const allowances = components.filter((c) => c.type === "allowance")
  const deductions = components.filter((c) => c.type === "deduction")

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Komponen Gaji</h1>
        {canManage && (
          <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Tambah Komponen
          </button>
        )}
      </div>

      {loading ? (
        <Spinner text="Memuat data..." className="py-12" />
      ) : components.length === 0 ? (
        <EmptyState
          icon={<svg className="size-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
          title="Belum Ada Komponen Gaji"
          description="Tambahkan komponen gaji seperti tunjangan dan potongan"
          action={canManage ? <button onClick={openCreate} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">+ Tambah Komponen</button> : undefined}
        />
      ) : (
        <div className="space-y-6">
          {/* Allowances */}
          {allowances.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-green-700 dark:text-green-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                Tunjangan ({allowances.length})
              </h2>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Nama</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Nilai</th>
                        <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden sm:table-cell">Kena Pajak</th>
                        <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden sm:table-cell">Status</th>
                        {canManage && <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Aksi</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {allowances.map((comp) => (
                        <tr key={comp.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                          <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100 whitespace-nowrap">{comp.name}</td>
                          <td className="px-4 py-3 text-right text-gray-800 dark:text-gray-100 whitespace-nowrap font-mono">
                            {comp.is_percentage ? `${comp.amount}%` : formatCurrency(comp.amount)}
                          </td>
                          <td className="px-4 py-3 text-center hidden sm:table-cell">
                            {comp.is_taxable ? <Badge variant="yellow">Ya</Badge> : <Badge variant="blue">Tidak</Badge>}
                          </td>
                          <td className="px-4 py-3 text-center hidden sm:table-cell">
                            {comp.is_active ? <Badge variant="green">Aktif</Badge> : <Badge variant="red">Nonaktif</Badge>}
                          </td>
                          {canManage && (
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => openEdit(comp)} className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs font-medium">
                                  <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>Edit
                                </button>
                                <button onClick={() => handleDelete(comp)} className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-xs font-medium">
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
            </div>
          )}

          {/* Deductions */}
          {deductions.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-red-700 dark:text-red-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                Potongan ({deductions.length})
              </h2>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Nama</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Nilai</th>
                        <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden sm:table-cell">Kena Pajak</th>
                        <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden sm:table-cell">Status</th>
                        {canManage && <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Aksi</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {deductions.map((comp) => (
                        <tr key={comp.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                          <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100 whitespace-nowrap">{comp.name}</td>
                          <td className="px-4 py-3 text-right text-gray-800 dark:text-gray-100 whitespace-nowrap font-mono">
                            {comp.is_percentage ? `${comp.amount}%` : formatCurrency(comp.amount)}
                          </td>
                          <td className="px-4 py-3 text-center hidden sm:table-cell">
                            {comp.is_taxable ? <Badge variant="yellow">Ya</Badge> : <Badge variant="blue">Tidak</Badge>}
                          </td>
                          <td className="px-4 py-3 text-center hidden sm:table-cell">
                            {comp.is_active ? <Badge variant="green">Aktif</Badge> : <Badge variant="red">Nonaktif</Badge>}
                          </td>
                          {canManage && (
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => openEdit(comp)} className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs font-medium">
                                  <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>Edit
                                </button>
                                <button onClick={() => handleDelete(comp)} className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-xs font-medium">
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
            </div>
          )}
        </div>
      )}

      {/* Modal Form */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Komponen Gaji" : "Tambah Komponen Gaji"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Komponen <span className="text-red-500">*</span></label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition" placeholder="Contoh: Tunjangan Transport" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipe <span className="text-red-500">*</span></label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "allowance" | "deduction" })}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition">
              <option value="allowance">Tunjangan</option>
              <option value="deduction">Potongan</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nilai <span className="text-red-500">*</span></label>
            <input type="number" required min={0} step="any" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition" placeholder="0" />
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="is_percentage" checked={form.is_percentage} onChange={(e) => setForm({ ...form, is_percentage: e.target.checked })}
                className="size-4 text-blue-600 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500" />
              <label htmlFor="is_percentage" className="text-sm font-medium text-gray-700 dark:text-gray-300">Dalam persentase (%)</label>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="is_taxable" checked={form.is_taxable} onChange={(e) => setForm({ ...form, is_taxable: e.target.checked })}
                className="size-4 text-blue-600 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500" />
              <label htmlFor="is_taxable" className="text-sm font-medium text-gray-700 dark:text-gray-300">Kena pajak</label>
            </div>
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
