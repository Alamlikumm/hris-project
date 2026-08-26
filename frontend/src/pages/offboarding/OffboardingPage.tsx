import { useEffect, useState } from "react"
import { useOffboardingStore } from "../../stores/offboardingStore"
import Swal from "sweetalert2"
import Badge from "../../components/ui/Badge"
import api from "../../services/api"
import type { Offboarding } from "../../types"

const checklistLabels: Record<string, string> = {
  laptop: "Laptop / PC dikembalikan",
  id_card: "Kartu ID dikembalikan",
  access_card: "Kartu Akses dikembalikan",
  email_deactivated: "Email perusahaan dinonaktifkan",
  final_settlement: "Gaji terakhir diselesaikan",
}

export default function OffboardingPage() {
  const offboardings = useOffboardingStore((s) => s.offboardings)
  const loading = useOffboardingStore((s) => s.loading)
  const fetchOffboardings = useOffboardingStore((s) => s.fetchOffboardings)
  const createOffboarding = useOffboardingStore((s) => s.createOffboarding)
  const updateChecklist = useOffboardingStore((s) => s.updateChecklist)
  const completeOffboarding = useOffboardingStore((s) => s.completeOffboarding)

  const [showForm, setShowForm] = useState(false)
  const [employees, setEmployees] = useState<any[]>([])
  const [form, setForm] = useState({ employee_id: "", resignation_date: "", last_working_date: "", reason: "" })
  const [expandedId, setExpandedId] = useState<number | null>(null)

  useEffect(() => {
    fetchOffboardings()
    api.get("/employees?per_page=100").then((res) => setEmployees(res.data.data || [])).catch(() => {})
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const result = await createOffboarding(form)
    if (result.success) {
      Swal.fire({ icon: "success", title: "Berhasil!", text: result.message, timer: 1500, showConfirmButton: false })
      setShowForm(false)
      setForm({ employee_id: "", resignation_date: "", last_working_date: "", reason: "" })
    } else {
      Swal.fire({ icon: "error", title: "Gagal", text: "Gagal membuat proses offboarding" })
    }
  }

  const handleChecklistToggle = async (ob: Offboarding, key: string) => {
    const newChecklist = { ...ob.checklist, [key]: !ob.checklist[key] }
    await updateChecklist(ob.id, { checklist: newChecklist })
  }

  const handleComplete = async (ob: Offboarding) => {
    const r = await Swal.fire({
      title: "Selesaikan Offboarding?",
      text: `Status karyawan ${ob.employee?.full_name || ""} akan diubah menjadi 'Resigned'`,
      icon: "warning", showCancelButton: true, confirmButtonText: "Selesaikan", confirmButtonColor: "#16a34a",
    })
    if (!r.isConfirmed) return
    const ok = await completeOffboarding(ob.id)
    if (ok) Swal.fire({ icon: "success", title: "Offboarding Selesai!", timer: 1500, showConfirmButton: false })
  }

  const handleSaveNotes = async (ob: Offboarding, notes: string) => {
    await updateChecklist(ob.id, { checklist: ob.checklist, exit_interview_notes: notes })
    Swal.fire({ icon: "success", title: "Catatan tersimpan", timer: 1000, showConfirmButton: false })
  }

  const inp = "w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Offboarding</h1>
        <button onClick={() => setShowForm(!showForm)} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Mulai Offboarding
        </button>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 mb-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Form Offboarding</h2>
          <form onSubmit={handleCreate} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Karyawan</label>
              <select value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} className={inp} required>
                <option value="">Pilih Karyawan</option>
                {employees.filter((e: any) => e.status === "active").map((e: any) => <option key={e.id} value={e.id}>{e.full_name} ({e.employee_id})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tanggal Resign</label><input type="date" value={form.resignation_date} onChange={(e) => setForm({ ...form, resignation_date: e.target.value })} className={inp} required /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hari Terakhir Kerja</label><input type="date" value={form.last_working_date} onChange={(e) => setForm({ ...form, last_working_date: e.target.value })} className={inp} required /></div>
            </div>
            <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alasan</label><textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={3} className={inp + " resize-none"} placeholder="Alasan resign..." /></div>
            <div className="flex gap-2"><button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">Mulai Offboarding</button><button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">Batal</button></div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12"><p className="text-gray-500 dark:text-gray-400">Memuat...</p></div>
      ) : (offboardings.data || []).length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center"><p className="text-gray-400">Belum ada proses offboarding</p></div>
      ) : (
        <div className="space-y-4">
          {(offboardings.data || []).map((ob: Offboarding) => (
            <div key={ob.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50" onClick={() => setExpandedId(expandedId === ob.id ? null : ob.id)}>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100">{ob.employee?.full_name || "-"}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{ob.employee?.department?.name} • Resign: {ob.resignation_date} • Last day: {ob.last_working_date}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={ob.status === "completed" ? "green" : "default"}>{ob.status === "completed" ? "Selesai" : "Dalam Proses"}</Badge>
                  <svg className={`size-5 text-gray-400 transition ${expandedId === ob.id ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>

              {expandedId === ob.id && (
                <div className="border-t border-gray-200 dark:border-gray-700 p-5 space-y-4">
                  {ob.reason && <div><p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Alasan Resign</p><p className="text-sm text-gray-700 dark:text-gray-300">{ob.reason}</p></div>}

                  <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Checklist Pengembalian</p>
                    <div className="space-y-2">
                      {Object.entries(ob.checklist || {}).map(([key, checked]) => (
                        <label key={key} className="flex items-center gap-3 cursor-pointer">
                          <input type="checkbox" checked={checked as boolean} onChange={() => ob.status !== "completed" && handleChecklistToggle(ob, key)}
                            disabled={ob.status === "completed"}
                            className="size-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50" />
                          <span className={`text-sm ${checked ? "text-gray-400 line-through" : "text-gray-700 dark:text-gray-300"}`}>{checklistLabels[key] || key}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {ob.status !== "completed" && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Catatan Exit Interview</p>
                      <textarea defaultValue={ob.exit_interview_notes || ""} rows={3} className={inp + " resize-none"} placeholder="Catatan exit interview..."
                        onBlur={(e) => handleSaveNotes(ob, e.target.value)} />
                    </div>
                  )}

                  {ob.status !== "completed" && (
                    <button onClick={() => handleComplete(ob)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition">
                      ✓ Selesaikan Offboarding
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
