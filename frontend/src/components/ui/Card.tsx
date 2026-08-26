import type { ReactNode, HTMLAttributes } from "react"
import { cn } from "../../lib/utils"

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  padding?: boolean
}

export default function Card({ children, padding = true, className = "", ...props }: CardProps) {
  return (
    <div
      className={cn("bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700", padding && "p-5", className)}
      {...props}
    >
      {children}
    </div>
  )
}
