import { useEffect, useState, useRef, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { usePermission } from "../../hooks/usePermission"
import api from "../../services/api"

interface NotifItem {
  id: string
  type: "leave" | "overtime"
  title: string
  message: string
  time: string
}

export default function NotificationBell() {
  const { can, isAdmin } = usePermission()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<NotifItem[]>([])
  const [loading, setLoading] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const canSeeLeaves = isAdmin() || can("approve-leaves")
  const canSeeOvertime = isAdmin() || can("approve-overtime")
  const shouldFetch = canSeeLeaves || canSeeOvertime

  const fetchNotifications = useCallback(async () => {
    if (!shouldFetch) return
    setLoading(true)
    const notifs: NotifItem[] = []

    try {
      if (canSeeLeaves) {
        const res = await api.get("/leaves", { params: { per_page: 5 } })
        const pending = (res.data.data || []).filter((l: any) => l.status === "pending")
        pending.forEach((l: any) => {
          notifs.push({
            id: `leave-${l.id}`,
            type: "leave",
            title: "Pengajuan Cuti",
            message: `${l.employee?.full_name || "Karyawan"} mengajukan cuti ${l.type} (${l.total_days} hari)`,
            time: l.start_date,
          })
        })
      }

      if (canSeeOvertime) {
        const res = await api.get("/overtimes", { params: { per_page: 5 } })
        const pending = (res.data.data || []).filter((o: any) => o.status === "pending")
        pending.forEach((o: any) => {
          notifs.push({
            id: `overtime-${o.id}`,
            type: "overtime",
            title: "Pengajuan Lembur",
            message: `${o.employee?.full_name || "Karyawan"} mengajukan lembur ${o.duration_hours} jam`,
            time: o.date,
          })
        })
      }
    } catch { /* ignore */ }

    setItems(notifs)
    setLoading(false)
  }, [shouldFetch, canSeeLeaves, canSeeOvertime])

  useEffect(() => { fetchNotifications() }, [fetchNotifications])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const handleClick = (item: NotifItem) => {
    setOpen(false)
    if (item.type === "leave") navigate("/leaves")
    else navigate("/overtime")
  }

  if (!shouldFetch) return null

  return (
    <div className="relative" ref={ref}>
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={() => { setOpen(!open); if (!open) fetchNotifications() }}
        className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none transition"
        aria-label="Notifikasi"
      >
        <svg className="size-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {items.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 animate-pulse">
            {items.length}
          </span>
        )}
      </motion.button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">Notifikasi</h3>
            {items.length > 0 && <span className="text-xs text-gray-500">{items.length} baru</span>}
          </div>
          <div className="max-h-72 overflow-y-auto">
            {loading ? (
              <div className="text-center py-6 text-sm text-gray-400">Memuat...</div>
            ) : items.length === 0 ? (
              <div className="text-center py-8">
                <svg className="size-10 mx-auto text-gray-300 dark:text-gray-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p className="text-sm text-gray-400 dark:text-gray-500 text-pretty">Tidak ada notifikasi</p>
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleClick(item)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-50 dark:border-gray-700 last:border-0 transition"
                >
                  <div className="flex items-start gap-3">
                    <div className={`size-8 rounded-lg flex items-center justify-center flex-shrink-0 ${item.type === "leave" ? "bg-yellow-100 dark:bg-yellow-900/30" : "bg-blue-100 dark:bg-blue-900/30"}`}>
                      {item.type === "leave" ? (
                        <svg className="size-4 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      ) : (
                        <svg className="size-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{item.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{item.message}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
