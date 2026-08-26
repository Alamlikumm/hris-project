import { useAuthStore } from "../stores/authStore"

export function usePermission() {
  const user = useAuthStore((s) => s.user)
  const permissions = user?.permissions ?? []
  const roles = user?.roles ?? []

  const can = (permission: string): boolean => permissions.includes(permission)

  const hasRole = (role: string): boolean => roles.includes(role)

  const isAdmin = (): boolean => roles.includes("admin")

  const isHR = (): boolean => roles.includes("hr")

  return { can, hasRole, isAdmin, isHR, roles, permissions }
}
