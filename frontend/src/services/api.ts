import axios from "axios"
import Swal from "sweetalert2"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  timeout: 30000,
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token")
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.message || "Terjadi kesalahan"

    if (status === 401) {
      localStorage.removeItem("token")
      Swal.fire({
        icon: "warning",
        title: "Sesi Berakhir",
        text: "Silakan login kembali",
        timer: 2000,
        showConfirmButton: true,
      }).then(() => {
        window.location.href = "/login"
      })
    } else if (status === 403) {
      Swal.fire({
        icon: "error",
        title: "Akses Ditolak",
        text: "Anda tidak memiliki izin untuk melakukan aksi ini",
        confirmButtonColor: "#dc2626",
      })
    } else if (status === 500) {
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Terjadi kesalahan pada server. Silakan coba lagi.",
        confirmButtonColor: "#dc2626",
      })
    } else if (error.code === "ECONNABORTED") {
      Swal.fire({
        icon: "error",
        title: "Timeout",
        text: "Koneksi terputus. Silakan coba lagi.",
        confirmButtonColor: "#dc2626",
      })
    } else if (!error.response) {
      Swal.fire({
        icon: "error",
        title: "Koneksi Gagal",
        text: "Tidak dapat terhubung ke server. Periksa koneksi Anda.",
        confirmButtonColor: "#dc2626",
      })
    }

    return Promise.reject(error)
  },
)

export default api
