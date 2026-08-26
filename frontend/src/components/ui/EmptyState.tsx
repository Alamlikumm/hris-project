import type { ReactNode } from "react"
import { cn } from "../../lib/utils"
interface EmptyStateProps {
  icon?: ReactNode
  title?: string
  description?: string
  action?: ReactNode
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className={cn("bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center")}>
      {icon && <div className="text-gray-300 dark:text-gray-600 mx-auto mb-4">{icon}</div>}
      {title && <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-1 text-balance">{title}</h3>}
      {description && <p className="text-sm text-gray-400 dark:text-gray-500 mb-4 text-pretty">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  )
}
