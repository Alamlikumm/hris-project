import { cn } from "../../lib/utils"

interface AvatarProps {
  name: string
  size?: "sm" | "md" | "lg"
  className?: string
}

const sizeStyles = { sm: "size-6 text-xs", md: "size-8 text-sm", lg: "size-10 text-base" }

export default function Avatar({ name, size = "md", className = "" }: AvatarProps) {
  const initials = name
    ?.split(" ")
    .map((n) => n.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U"

  return (
    <div className={cn(
      sizeStyles[size], 
      "bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-700 dark:text-blue-300 font-medium flex-shrink-0",
      className
    )}>
      {initials}
    </div>
  )
}
