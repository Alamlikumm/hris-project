import { cn } from "../../lib/utils"

interface SpinnerProps {
  size?: "sm" | "md" | "lg"
  text?: string
  className?: string
}

const sizes = { sm: "size-5", md: "size-8", lg: "size-12" }

export default function Spinner({ size = "md", text, className = "" }: SpinnerProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2", className)}>
      <svg className={cn("animate-spin text-blue-600", sizes[size])} viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      {text && <p className="text-sm text-gray-500 dark:text-gray-400">{text}</p>}
    </div>
  )
}
