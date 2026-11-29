import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { SKINS, useTheme, type Skin } from "../../contexts/ThemeContext"

const swatches: Record<Skin, string[]> = {
  classic: ["#ffffff", "#2563eb", "#f9fafb"],
  modern: ["#0b1220", "#4f46e5", "#f4f6fc"],
}

export default function ThemeSwitcher() {
  const { skin, setSkin } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const active = SKINS.find((item) => item.id === skin) ?? SKINS[0]

  return (
    <div className="relative" ref={ref}>
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
        aria-label="Ganti tema tampilan"
        aria-expanded={open}
      >
        <svg className="size-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
        <span className="text-xs font-medium text-gray-600 dark:text-gray-300 hidden sm:block">{active.label}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-3 z-50"
          >
            <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Tema tampilan</p>
            <div className="space-y-2">
              {SKINS.map((item) => {
                const isActive = item.id === skin
                return (
                  <button
                    key={item.id}
                    onClick={() => { setSkin(item.id); setOpen(false) }}
                    className={`w-full text-left rounded-lg border p-3 transition ${isActive ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{item.label}</span>
                      {isActive && (
                        <svg className="size-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-pretty">{item.description}</p>
                    <div className="flex gap-1 mt-2">
                      {swatches[item.id].map((color) => (
                        <span
                          key={color}
                          className="h-4 flex-1 rounded border border-black/10"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
