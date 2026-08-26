import { motion } from "framer-motion"

interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}

interface PaginationProps {
  meta?: PaginationMeta
  page: number
  onPageChange: (page: number) => void
}

export default function Pagination({ meta, page, onPageChange }: PaginationProps) {
  if (!meta || meta.last_page <= 1) return null

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Menampilkan <span className="tabular-nums">{meta.from}</span> - <span className="tabular-nums">{meta.to}</span> dari <span className="tabular-nums">{meta.total}</span> data
      </p>
      <div className="flex items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition"
        >
          Prev
        </motion.button>
        <span className="px-3 py-2 text-sm font-medium text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 rounded-lg tabular-nums">{page}</span>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(page + 1)}
          disabled={page >= meta.last_page}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition"
        >
          Next
        </motion.button>
      </div>
    </div>
  )
}
