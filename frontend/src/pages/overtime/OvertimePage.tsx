import { useEffect, useState } from "react"
import { useOvertimeStore } from "../../stores/overtimeStore"
import { usePermission } from "../../hooks/usePermission"
import Swal from "sweetalert2"
import Badge from "../../components/ui/Badge"
import Button from "../../components/ui/Button"
import { motion } from "framer-motion"
import type { Overtime, OvertimeStatus } from "../../types"

export default function OvertimePage() {
  const { can, isAdmin, hasRole } = usePermission()
  const isManager = isAdmin() || hasRole("hr") || can("approve-overtime")

  const myOvertimes = useOvertimeStore((s) => s.overtimes)
  const allOvertimes = useOvertimeStore((s) => s.allOvertimes)
  const loading = useOvertimeStore((s) => s.loading)
  const fetchMyOvertimes = useOvertimeStore((s) => s.fetchMyOvertimes)
  const fetchAllOvertimes = useOvertimeStore((s) => s.fetchAllOvertimes)
  const submitOvertime = useOvertimeStore((s) => s.submitOvertime)
  const approveOvertime = useOvertimeStore((s) => s.approveOvertime)
  const rejectOvertime = useOvertimeStore((s) => s.rejectOvertime)

  const [showForm, setShowForm] = useState(false)
  const [tab, setTab] = useState<"my" | "all">("my")
  const [form, setForm] = useState({ date: "", start_time: "", end_time: "", reason: "" })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchMyOvertimes()
    if (isManager) fetchAllOvertimes()
  }, [isManager, fetchAllOvertimes, fetchMyOvertimes])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const result = await submitOvertime(form)
    setSubmitting(false)
    if (result.success) {
      Swal.fire({ icon: "success", title: "Berhasil!", text: result.message, timer: 1500, showConfirmButton: false })
      setShowForm(false)
      setForm({ date: "", start_time: "", end_time: "", reason: "" })
    } else {
      Swal.fire({ icon: "error", title: "Gagal", text: "Gagal mengajukan lembur" })
    }
  }

  const handleApprove = async (ot: Overtime) => {
    const r = await Swal.fire({ title: "Setujui Lembur?", text: `${ot.employee?.full_name || ""} - ${ot.date}`, icon: "question", showCancelButton: true, confirmButtonText: "Setujui", confirmButtonColor: "#16a34a" })
    if (!r.isConfirmed) return
    const ok = await approveOvertime(ot.id)
    if (ok) Swal.fire({ icon: "success", title: "Disetujui!", timer: 1500, showConfirmButton: false })
  }

  const handleReject = async (ot: Overtime) => {
    const r = await Swal.fire({ title: "Tolak Lembur?", icon: "warning", showCancelButton: true, confirmButtonText: "Tolak", confirmButtonColor: "#dc2626" })
    if (!r.isConfirmed) return
    const ok = await rejectOvertime(ot.id)
    if (ok) Swal.fire({ icon: "success", title: "Ditolak", timer: 1500, showConfirmButton: false })
  }

  const statusBadge = (s: OvertimeStatus) => {
    const map: Record<OvertimeStatus, [string, "default" | "green" | "red"]> = {
      pending: ["Pending", "default"], approved: ["Disetujui", "green"], rejected: ["Ditolak", "red"],
    }
    const [label, variant] = map[s] || [s, "default"]
    return <Badge variant={variant}>{label}</Badge>
  }

  const formatRp = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n || 0)

  const currentList = tab === "my" ? myOvertimes : (allOvertimes.data || [])

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Lembur</h1>
        <div className="flex items-center gap-2">
          {isManager && (
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setTab("my")} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${tab === "my" ? "bg-white dark:bg-gray-600 shadow text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-400"}`}>Lembur Saya</motion.button>
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setTab("all")} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${tab === "all" ? "bg-white dark:bg-gray-600 shadow text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-400"}`}>Semua Lembur</motion.button>
            </div>
          )}
          <Button onClick={() => setShowForm(!showForm)} icon={<svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
            Ajukan Lembur
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 mb-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Form Pengajuan Lembur</h2>
          <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tanggal</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Jam Mulai</label>
                <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Jam Selesai</label>
                <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alasan</label>
              <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none" placeholder="Alasan lembur..." required />
            </div>
            <div className="flex gap-2">
              <Button type="submit" loading={submitting}>Kirim Pengajuan</Button>
              <Button variant="secondary" type="button" onClick={() => setShowForm(false)}>Batal</Button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12"><p className="text-gray-500 dark:text-gray-400">Memuat...</p></div>
      ) : currentList.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
          <p className="text-gray-400">Belum ada data lembur</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  {tab === "all" && <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Karyawan</th>}
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Tanggal</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Jam</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Durasi</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Alasan</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Nominal</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                  {tab === "all" && <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-gray-900 dark:text-gray-300">
                {currentList.map((ot) => (
                  <tr key={ot.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    {tab === "all" && <td className="px-4 py-3 whitespace-nowrap">{ot.employee?.full_name || "-"}</td>}
                    <td className="px-4 py-3">{ot.date}</td>
                    <td className="px-4 py-3">{ot.start_time} - {ot.end_time}</td>
                    <td className="px-4 py-3">{ot.duration_hours} jam</td>
                    <td className="px-4 py-3 max-w-[200px] truncate">{ot.reason}</td>
                    <td className="px-4 py-3 text-right">{ot.overtime_amount > 0 ? formatRp(ot.overtime_amount) : "-"}</td>
                    <td className="px-4 py-3">{statusBadge(ot.status)}</td>
                    {tab === "all" && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {ot.status === "pending" && (
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => handleApprove(ot)} className="text-green-600 dark:text-green-400 hover:text-green-800 text-xs font-medium">Setujui</button>
                            <button onClick={() => handleReject(ot)} className="text-red-600 dark:text-red-400 hover:text-red-800 text-xs font-medium">Tolak</button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
