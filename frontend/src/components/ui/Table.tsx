import type { ReactNode } from "react"
import { cn } from "../../lib/utils"
interface Column<T> {
  key: string
  header: string
  render: (item: T) => ReactNode
  hide?: "sm" | "md" | "lg"
  className?: string
  headerClass?: string
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  onRowClick?: (item: T) => void
  emptyMessage?: string
}

export default function Table<T>({ columns, data, onRowClick, emptyMessage = "Tidak ada data" }: TableProps<T>) {
  if (data.length === 0) {
    return (
      <div className={cn("bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center")}>
        <p className="text-gray-400 dark:text-gray-500 text-balance">{emptyMessage}</p>
      </div>
    )
  }

  const hideClass = (hide?: "sm" | "md" | "lg") => {
    if (hide === "sm") return "hidden sm:table-cell"
    if (hide === "md") return "hidden md:table-cell"
    if (hide === "lg") return "hidden lg:table-cell"
    return ""
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn("text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400", hideClass(col.hide), col.headerClass)}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {data.map((item, idx) => (
              <tr
                key={(item as Record<string, unknown>).id as string || idx}
                className={cn("hover:bg-gray-50 dark:hover:bg-gray-700 transition", onRowClick && "cursor-pointer")}
                onClick={() => onRowClick?.(item)}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn("px-4 py-3", hideClass(col.hide), col.className)}
                  >
                    {col.render(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
