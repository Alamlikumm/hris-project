import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { cn } from "../../lib/utils"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useAuthStore } from "../../stores/authStore"
import { loginSchema, type LoginFormData } from "../../lib/schemas"
import Swal from "sweetalert2"

export default function LoginPage() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true)
    const result = await login(data.email, data.password)
    setLoading(false)

    if (result.success) {
      const user = useAuthStore.getState().user
      await Swal.fire({
        icon: "success",
        title: "Login Berhasil",
        text: `Selamat datang, ${user?.name || "User"}!`,
        timer: 1500,
        showConfirmButton: false,
      })
      navigate("/", { replace: true })
    } else {
      Swal.fire({
        icon: "error",
        title: "Login Gagal",
        text: "Email atau password salah",
        confirmButtonColor: "#dc2626",
      })
    }
  }

  const inputClass = (field: keyof LoginFormData) =>
    cn(
      "w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100",
      errors[field] ? "border-red-400" : "border-gray-300 dark:border-gray-600"
    )

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center size-16 bg-blue-600 rounded-2xl mb-4">
            <span className="text-2xl font-bold text-white">H</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">HRIS Dido's Company</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Human Resource Information System</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Login</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input
                type="email"
                id="email"
                {...register("email")}
                placeholder="name@example.com"
                className={inputClass("email")}
                autoFocus
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                id="password"
                {...register("password")}
                placeholder="password"
                className={inputClass("password")}
              />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <motion.button 
              type="submit" 
              disabled={loading}
              whileTap={{ scale: 0.97 }}
              className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
            >
              {loading && (
                <svg className="animate-spin size-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {loading ? "Login..." : "Login"}
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  )
}
