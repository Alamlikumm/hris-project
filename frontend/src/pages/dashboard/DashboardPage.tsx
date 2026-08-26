import { useEffect } from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"

const MotionLink = motion(Link)
import { useAuthStore } from "../../stores/authStore"
import { useDashboardStore } from "../../stores/dashboardStore"
import { usePermission } from "../../hooks/usePermission"
import Spinner from "../../components/ui/Spinner"

const formatRupiah = (num: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num || 0)

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const { isAdmin } = usePermission()
  const stats = useDashboardStore((s) => s.stats)
  const loading = useDashboardStore((s) => s.loading)
  const fetchStats = useDashboardStore((s) => s.fetchStats)

  useEffect(() => { fetchStats() }, [fetchStats])

  if (loading) return <Spinner size="lg" text="Memuat data..." className="h-64" />

  const isEmployee = !isAdmin()

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Selamat datang, {user?.name || "User"}!</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Berikut ringkasan HRIS hari ini</p>
        </div>
        
        {/* Quick Actions */}
        <div className="flex gap-2">
          {isEmployee ? (
            <>
              <MotionLink to="/attendance" whileTap={{ scale: 0.97 }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm inline-flex items-center gap-2">
                <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Clock In/Out
              </MotionLink>
              <MotionLink to="/leaves" whileTap={{ scale: 0.97 }} className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm inline-flex items-center gap-2">
                <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                Ajukan Cuti
              </MotionLink>
            </>
          ) : (
            <MotionLink to="/employees/new" whileTap={{ scale: 0.97 }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm inline-flex items-center gap-2">
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Tambah Karyawan
            </MotionLink>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Karyawan</p>
            <div className="size-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="size-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 tabular-nums">{stats?.total_employees || 0}</p>
          <p className="text-xs text-gray-500 mt-1">Karyawan aktif</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">Hadir Hari Ini</p>
            <div className="size-10 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="size-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 tabular-nums">{stats?.present_today || 0}</p>
          <p className="text-xs text-gray-500 mt-1">Karyawan hadir</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">Cuti Pending</p>
            <div className="size-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <svg className="size-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 tabular-nums">{stats?.pending_leaves || 0}</p>
          <p className="text-xs text-gray-500 mt-1">Menunggu persetujuan</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">Payroll Bulan Ini</p>
            <div className="size-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="size-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 tabular-nums">{formatRupiah(stats?.monthly_payroll || 0)}</p>
          <p className="text-xs text-gray-500 mt-1">Total dibayarkan</p>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        {/* Kehadiran */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Kehadiran 7 Hari Terakhir</h3>
          {stats?.attendance_chart?.length ? (
            <div className="flex items-end justify-between gap-2 h-40">
              {stats.attendance_chart.map((day, idx) => {
                const maxVal = Math.max(...stats.attendance_chart.map((d) => d.present + d.absent), 1)
                const presentH = (day.present / maxVal) * 100
                const absentH = (day.absent / maxVal) * 100
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                    <div className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition">{day.present}/{day.present + day.absent}</div>
                    <div className="w-full max-w-[32px] bg-gray-100 dark:bg-gray-700 rounded-t flex flex-col justify-end overflow-hidden" style={{ height: '100%' }}>
                      {day.absent > 0 && <div className="w-full bg-red-400" style={{ height: `${absentH}%` }} title={`Absen: ${day.absent}`} />}
                      <div className="w-full bg-green-500" style={{ height: `${presentH}%` }} title={`Hadir: ${day.present}`} />
                    </div>
                    <span className="text-[10px] text-gray-500">{new Date(day.date + "T00:00:00").toLocaleDateString("id-ID", { weekday: "short" })}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-center text-gray-400 dark:text-gray-500 py-8">Belum ada data kehadiran</p>
          )}
        </div>

        {/* Payroll Trend */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Trend Payroll (3 Bulan Terakhir)</h3>
          {stats?.payroll_trend?.length ? (
            <div className="flex items-end justify-around h-40 pt-4">
              {stats.payroll_trend.map((pt, idx) => {
                const maxVal = Math.max(...stats.payroll_trend!.map((d) => d.total), 1)
                const height = (pt.total / maxVal) * 100
                return (
                  <div key={idx} className="flex flex-col items-center gap-2 group w-1/4">
                    <div className="text-[10px] sm:text-xs text-gray-500 whitespace-nowrap">{formatRupiah(pt.total)}</div>
                    <div className="w-full max-w-[40px] bg-blue-100 dark:bg-blue-900/30 rounded-t flex items-end" style={{ height: '100px' }}>
                      <div className="w-full bg-blue-500 dark:bg-blue-600 rounded-t transition-all duration-500" style={{ height: `${height}%` }} />
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{pt.period}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-center text-gray-400 dark:text-gray-500 py-8">Belum ada data payroll</p>
          )}
        </div>

        {/* Departemen & Cuti */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Distribusi Karyawan per Departemen</h3>
            {stats?.department_distribution?.length ? (
              <div className="space-y-3">
                {stats.department_distribution.map((dept, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-300">{dept.name}</span>
                      <span className="font-medium text-gray-800 dark:text-gray-100">{dept.count} Org</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                      <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${(dept.count / stats.total_employees) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">Data departemen kosong</p>
            )}
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Statistik Cuti Bulan Ini</h3>
            {stats?.leave_distribution?.length ? (
              <div className="flex flex-wrap gap-4">
                {stats.leave_distribution.map((lv, i) => {
                  const colors = ["bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400", "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"]
                  return (
                    <div key={i} className={`flex-1 min-w-[120px] p-4 rounded-xl ${colors[i % colors.length]}`}>
                      <p className="text-sm opacity-80 mb-1">{lv.name}</p>
                      <p className="text-2xl font-bold">{lv.count}</p>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-400 py-4">Belum ada karyawan cuti bulan ini</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
