import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useLeaveStore } from "../../stores/leaveStore"
import { usePermission } from "../../hooks/usePermission"
import { leaveSchema, type LeaveFormData } from "../../lib/schemas"
import Swal from "sweetalert2"
import Badge from "../../components/ui/Badge"
import Button from "../../components/ui/Button"
import type { LeaveType, LeaveStatus } from "../../types"

export default function LeavePage() {
  const { can } = usePermission()
  const leaves = useLeaveStore((s) => s.leaves)
  const loading = useLeaveStore((s) => s.loading)
  const showForm = useLeaveStore((s) => s.showForm)
  const submitting = useLeaveStore((s) => s.submitting)
  const setShowForm = useLeaveStore((s) => s.setShowForm)
  const fetchLeaves = useLeaveStore((s) => s.fetchLeaves)
  const submitLeave = useLeaveStore((s) => s.submitLeave)
  const approveLeave = useLeaveStore((s) => s.approveLeave)
  const rejectLeave = useLeaveStore((s) => s.rejectLeave)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeaveFormData>({
    resolver: zodResolver(leaveSchema),
    defaultValues: { type: "annual" },
  })

  useEffect(() => { fetchLeaves() }, [fetchLeaves])

  const onSubmit = async (data: LeaveFormData) => {
    const ok = await submitLeave(data)
    if (ok) {
      Swal.fire({ icon: "success", title: "Berhasil!", text: "Pengajuan cuti berhasil dikirim", timer: 1500, showConfirmButton: false })
      reset({ type: "annual", start_date: "", end_date: "", reason: "" })
      setShowForm(false)
    } else {
      Swal.fire({ icon: "error", title: "Gagal", text: "Gagal mengajukan cuti" })
    }
  }

  const handleApprove = async (id: number) => {
    const result = await Swal.fire({
      title: "Setujui Cuti?",
      icon: "question", showCancelButton: true, confirmButtonText: "Ya, Setujui", cancelButtonText: "Batal",
      confirmButtonColor: "#16a34a",
    })
    if (!result.isConfirmed) return
    const ok = await approveLeave(id)
    if (ok) {
      Swal.fire({ icon: "success", title: "Disetujui!", timer: 1500, showConfirmButton: false })
    } else {
      Swal.fire({ icon: "error", title: "Gagal", text: "Gagal menyetujui cuti" })
    }
  }

  const handleReject = async (id: number) => {
    const result = await Swal.fire({
      title: "Tolak Cuti?",
      text: "Cuti yang ditolak tidak dapat dibatalkan",
      icon: "warning", showCancelButton: true, confirmButtonText: "Ya, Tolak", cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
    })
    if (!result.isConfirmed) return
    const ok = await rejectLeave(id)
    if (ok) {
      Swal.fire({ icon: "success", title: "Ditolak!", timer: 1500, showConfirmButton: false })
    } else {
      Swal.fire({ icon: "error", title: "Gagal", text: "Gagal menolak cuti" })
    }
  }

  const statusBadge = (s: LeaveStatus) => {
    const map: Record<LeaveStatus, [string, "yellow" | "green" | "red"]> = {
      pending: ["Pending", "yellow"],
      approved: ["Disetujui", "green"],
      rejected: ["Ditolak", "red"],
    }
    const [label, variant] = map[s] || [s, "default"]
    return <Badge variant={variant}>{label}</Badge>
  }

  const typeLabel = (t: LeaveType): string => {
    const map: Record<LeaveType, string> = { annual: "Tahunan", sick: "Sakit", personal: "Pribadi", maternity: "Melahirkan", other: "Lainnya" }
    return map[t] || t
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Cuti</h1>
        <Button onClick={() => setShowForm(!showForm)} icon={
          <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
        }>
          Ajukan Cuti
        </Button>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 mb-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Form Pengajuan Cuti</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipe Cuti</label>
              <select {...register("type")}
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
                <option value="annual">Tahunan</option>
                <option value="sick">Sakit</option>
                <option value="personal">Pribadi</option>
                <option value="maternity">Melahirkan</option>
                <option value="other">Lainnya</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Mulai</label>
                <input type="date" {...register("start_date")}
                  className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${errors.start_date ? "border-red-400" : "border-gray-300 dark:border-gray-600"}`} />
                {errors.start_date && <p className="text-red-500 text-xs mt-1">{errors.start_date.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Selesai</label>
                <input type="date" {...register("end_date")}
                  className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${errors.end_date ? "border-red-400" : "border-gray-300 dark:border-gray-600"}`} />
                {errors.end_date && <p className="text-red-500 text-xs mt-1">{errors.end_date.message}</p>}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alasan</label>
              <textarea {...register("reason")} rows={3}
                className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${errors.reason ? "border-red-400" : "border-gray-300 dark:border-gray-600"}`}
                placeholder="Jelaskan alasan cuti..." />
              {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason.message}</p>}
            </div>
            <div className="flex gap-2">
              <Button type="submit" loading={submitting}>Kirim Pengajuan</Button>
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Batal</Button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12"><p className="text-gray-500 dark:text-gray-400">Memuat...</p></div>
      ) : leaves.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
          <p className="text-gray-400 dark:text-gray-500">Belum ada pengajuan cuti</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Tipe</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Mulai</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Selesai</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Hari</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                  {can("approve-leaves") && (
                    <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Aksi</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {leaves.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-4 py-3">{typeLabel(l.type)}</td>
                    <td className="px-4 py-3">{l.start_date}</td>
                    <td className="px-4 py-3">{l.end_date}</td>
                    <td className="px-4 py-3">{l.total_days} hari</td>
                    <td className="px-4 py-3">{statusBadge(l.status)}</td>
                    {can("approve-leaves") && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {l.status === "pending" && (
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => handleApprove(l.id)} className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 text-xs font-medium">Setujui</button>
                            <button onClick={() => handleReject(l.id)} className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-xs font-medium">Tolak</button>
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
