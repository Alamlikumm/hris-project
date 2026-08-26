import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { cn } from "../../lib/utils"
import { useAuthStore } from "../../stores/authStore"
import api from "../../services/api"
import Badge from "../../components/ui/Badge"
import Spinner from "../../components/ui/Spinner"
import type { Employee, Attendance, Leave, Payroll } from "../../types"

const formatRupiah = (num: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num || 0)

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user)
  const [loading, setLoading] = useState(true)
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [attendances, setAttendances] = useState<Attendance[]>([])
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [latestPayroll, setLatestPayroll] = useState<Payroll | null>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true)
      try {
        const [attRes, leaveRes] = await Promise.all([
          api.get("/attendance/my", { params: { per_page: 5 } }),
          api.get("/leaves/my"),
        ])
        setAttendances(attRes.data.data || [])
        setLeaves(leaveRes.data.data || [])

        // Try to fetch employee detail if user has employee_id
        if (user?.employee_id) {
          try {
            const empRes = await api.get(`/employees/${user.employee_id}`)
            setEmployee(empRes.data.data || null)
          } catch { /* ignore */ }
        }

        // Try to get latest payroll
        try {
          const payRes = await api.get("/payrolls/my", { params: { per_page: 1 } })
          if (payRes.data.data?.length > 0) {
            setLatestPayroll(payRes.data.data[0])
          }
        } catch { /* ignore */ }
      } catch { /* ignore */ }
      finally { setLoading(false) }
    }
    fetchProfile()
  }, [user?.employee_id])

  if (loading) return <Spinner size="lg" text="Memuat profil..." className="h-64" />

  const statusBadge = (s: string) => {
    if (s === "active") return <Badge variant="green">Aktif</Badge>
    if (s === "inactive") return <Badge variant="yellow">Nonaktif</Badge>
    return <Badge variant="red">Resign</Badge>
  }

  const leaveStatusBadge = (s: string) => {
    if (s === "approved") return <Badge variant="green">Disetujui</Badge>
    if (s === "rejected") return <Badge variant="red">Ditolak</Badge>
    return <Badge variant="yellow">Pending</Badge>
  }

  const attendanceStatusBadge = (s: string) => {
    if (s === "present") return <Badge variant="green">Hadir</Badge>
    if (s === "late") return <Badge variant="yellow">Terlambat</Badge>
    if (s === "absent") return <Badge variant="red">Absen</Badge>
    return <Badge variant="blue">{s}</Badge>
  }

  const handleDownloadSlip = async () => {
    if (!latestPayroll) return
    try {
      const res = await api.get(`/payrolls/my/${latestPayroll.id}/pdf`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `Slip-Gaji-${latestPayroll.period}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (e) {
      console.error("Gagal mendownload slip gaji", e)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", bounce: 0, duration: 0.4 }
    }
  }

  return (
    <motion.div 
      className="max-w-4xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.h1 variants={itemVariants} className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6 text-balance">
        Profil Saya
      </motion.h1>

      {/* Profile Card */}
      <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
        <div className="bg-blue-600 h-24 md:h-32" />
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10 sm:-mt-12">
            <div className="size-20 sm:size-24 bg-white dark:bg-gray-700 rounded-2xl border-4 border-white dark:border-gray-800 shadow-lg flex items-center justify-center text-3xl font-bold text-blue-600 dark:text-blue-400">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 pb-1">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 text-balance">{user?.name}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 text-pretty">{user?.email}</p>
            </div>
            {employee && <div className="pb-1">{statusBadge(employee.status)}</div>}
          </div>

          {employee && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">NIP</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 font-mono tabular-nums">{employee.employee_id}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Departemen</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{employee.department?.name || "-"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Jabatan</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{employee.position?.name || "-"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Tanggal Masuk</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 tabular-nums">{employee.hire_date ? new Date(employee.hire_date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-"}</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Attendance */}
        <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2 text-balance">
            <svg className="size-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
            Absensi Terakhir
          </h3>
          {attendances.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4 text-pretty">Belum ada data absensi</p>
          ) : (
            <div className="space-y-3">
              {attendances.map((att) => (
                <div key={att.id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-700 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100 tabular-nums">{new Date(att.date + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short" })}</p>
                    <p className="text-xs text-gray-400 tabular-nums">{att.clock_in?.substring(0, 5) || "--:--"} — {att.clock_out?.substring(0, 5) || "--:--"}</p>
                  </div>
                  {attendanceStatusBadge(att.status)}
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Leave History */}
        <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2 text-balance">
            <svg className="size-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            Riwayat Cuti
          </h3>
          {leaves.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4 text-pretty">Belum ada riwayat cuti</p>
          ) : (
            <div className="space-y-3">
              {leaves.slice(0, 5).map((lv) => (
                <div key={lv.id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-700 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100 capitalize">{lv.type === "annual" ? "Tahunan" : lv.type === "sick" ? "Sakit" : lv.type === "personal" ? "Pribadi" : lv.type}</p>
                    <p className="text-xs text-gray-400 tabular-nums">{lv.start_date} — {lv.end_date} ({lv.total_days} hari)</p>
                  </div>
                  {leaveStatusBadge(lv.status)}
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Latest Payroll */}
        {latestPayroll && (
          <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2 text-balance">
                <svg className="size-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span className="tabular-nums">Slip Gaji Terakhir — {latestPayroll.period}</span>
              </h3>
              <motion.button 
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                onClick={handleDownloadSlip} 
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg text-sm font-medium transition-colors"
              >
                <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Download Slip
              </motion.button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Gaji Pokok</p>
                <p className="text-sm font-bold text-gray-800 dark:text-gray-100 tabular-nums">{formatRupiah(latestPayroll.basic_salary)}</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                <p className="text-xs text-green-600 dark:text-green-400 mb-1">Tunjangan</p>
                <p className="text-sm font-bold text-green-700 dark:text-green-300 tabular-nums">+{formatRupiah(latestPayroll.allowances)}</p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                <p className="text-xs text-red-600 dark:text-red-400 mb-1">Potongan</p>
                <p className="text-sm font-bold text-red-700 dark:text-red-300 tabular-nums">-{formatRupiah(latestPayroll.deductions)}</p>
              </div>
              <div className="bg-blue-600 rounded-lg p-3">
                <p className="text-xs text-blue-100 mb-1">Take Home Pay</p>
                <p className="text-sm font-bold text-white tabular-nums">{formatRupiah(latestPayroll.net_salary)}</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
