import { useEffect, useCallback } from "react"
import { useAttendanceStore } from "../../stores/attendanceStore"
import Swal from "sweetalert2"
import Badge from "../../components/ui/Badge"
import type { AttendanceStatus } from "../../types"
import { motion } from "framer-motion"

export default function AttendancePage() {
  const attendances = useAttendanceStore((s) => s.attendances)
  const loading = useAttendanceStore((s) => s.loading)
  const clocking = useAttendanceStore((s) => s.clocking)
  const todayAttendance = useAttendanceStore((s) => s.todayAttendance)
  const month = useAttendanceStore((s) => s.month)
  const setMonth = useAttendanceStore((s) => s.setMonth)
  const fetchAttendances = useAttendanceStore((s) => s.fetchAttendances)
  const clockIn = useAttendanceStore((s) => s.clockIn)
  const clockOut = useAttendanceStore((s) => s.clockOut)

  useEffect(() => { fetchAttendances() }, [month, fetchAttendances])

  useEffect(() => {
    const timer = setInterval(() => {
      const el = document.getElementById("live-clock")
      if (el) el.textContent = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleClockIn = useCallback(async () => {
    const result = await clockIn()
    if (result.success) {
      const now = new Date()
      const t = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
      Swal.fire({
        icon: "success", title: "Clock In Berhasil!",
        html: `<p>Waktu: <strong>${t}</strong></p><p class="text-sm mt-1">${result.data?.status === "late" ? "Anda datang terlambat" : "Selamat bekerja!"}</p>`,
        timer: 2000, showConfirmButton: false,
      })
    } else {
      Swal.fire({ icon: "error", title: "Clock In Gagal", text: result.message, confirmButtonColor: "#dc2626" })
    }
  }, [clockIn])

  const handleClockOut = useCallback(async () => {
    const result = await clockOut()
    if (result.success) {
      const now = new Date()
      const t = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
      Swal.fire({
        icon: "success", title: "Clock Out Berhasil!",
        html: `<p>Waktu: <strong>${t}</strong></p><p class="text-sm mt-1">Sampai jumpa besok!</p>`,
        timer: 2000, showConfirmButton: false,
      })
    } else {
      Swal.fire({ icon: "error", title: "Clock Out Gagal", text: result.message, confirmButtonColor: "#dc2626" })
    }
  }, [clockOut])

  const statusBadge = (s: AttendanceStatus) => {
    const map: Record<AttendanceStatus, [string, "green" | "yellow" | "red" | "blue" | "purple"]> = {
      present: ["Hadir", "green"],
      late: ["Terlambat", "yellow"],
      absent: ["Absen", "red"],
      leave: ["Cuti", "blue"],
      permission: ["Izin", "purple"],
    }
    const [label, variant] = map[s] || [s, "default"]
    return <Badge variant={variant}>{label}</Badge>
  }

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">Absensi</h1>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 md:p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
              {new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </p>
            <p id="live-clock" className="text-3xl font-bold text-gray-800 dark:text-gray-100">
              {new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            {!todayAttendance?.clock_in ? (
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleClockIn} disabled={clocking}
                className="flex-1 sm:flex-none bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition">
                {clocking ? "Proses..." : "Clock In"}
              </motion.button>
            ) : !todayAttendance?.clock_out ? (
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleClockOut} disabled={clocking}
                className="flex-1 sm:flex-none bg-orange-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-700 disabled:opacity-50 transition">
                {clocking ? "Proses..." : "Clock Out"}
              </motion.button>
            ) : (
              <div className="text-center py-3 px-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-green-700 dark:text-green-300 font-medium text-sm">Selesai</p>
                <p className="text-xs text-green-500 dark:text-green-400">Clock out: {todayAttendance.clock_out}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Bulan:</label>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" />
      </div>

      {loading ? (
        <div className="text-center py-12"><p className="text-gray-500 dark:text-gray-400">Memuat...</p></div>
      ) : attendances.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 dark:text-gray-500">Belum ada data absensi bulan ini</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Tanggal</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Clock In</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Clock Out</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {attendances.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-4 py-3">{a.date}</td>
                    <td className="px-4 py-3">{a.clock_in || "-"}</td>
                    <td className="px-4 py-3">{a.clock_out || "-"}</td>
                    <td className="px-4 py-3">{statusBadge(a.status)}</td>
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
