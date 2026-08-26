import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import api from "../../services/api"
import { useEmployeeStore } from "../../stores/employeeStore"
import { employeeFormSchema, type EmployeeFormData } from "../../lib/schemas"
import Swal from "sweetalert2"
import Spinner from "../../components/ui/Spinner"
import Button from "../../components/ui/Button"

export default function EmployeeFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEdit = !!id

  const departments = useEmployeeStore((s) => s.departments)
  const positions = useEmployeeStore((s) => s.positions)
  const fetchReferences = useEmployeeStore((s) => s.fetchReferences)

  const [fetchLoading, setFetchLoading] = useState(isEdit)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: { status: "active" },
  })

  useEffect(() => {
    fetchReferences()
    if (isEdit) fetchEmployee()
  }, [id, isEdit, fetchReferences, fetchEmployee])

  const fetchEmployee = async () => {
    try {
      const res = await api.get(`/employees/${id}`)
      const emp = res.data.data
      reset({
        employee_id: emp.employee_id || "",
        first_name: emp.first_name || "",
        last_name: emp.last_name || "",
        email: emp.user?.email || "",
        phone: emp.phone || "",
        address: emp.address || "",
        hire_date: emp.hire_date || "",
        department_id: emp.department?.id?.toString() || "",
        position_id: emp.position?.id?.toString() || "",
        status: emp.status || "active",
      })
    } catch {
      Swal.fire({ icon: "error", title: "Gagal", text: "Tidak dapat memuat data" })
      navigate("/employees")
    } finally { setFetchLoading(false) }
  }

  const onSubmit = async (data: EmployeeFormData) => {
    try {
      if (isEdit) await api.put(`/employees/${id}`, data)
      else await api.post("/employees", data)
      await Swal.fire({ icon: "success", title: "Berhasil!", timer: 1500, showConfirmButton: false })
      navigate("/employees")
    } catch (err: unknown) {
      const error = err as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } }
      const respErrors = error.response?.data?.errors
      if (respErrors) {
        for (const [field, messages] of Object.entries(respErrors)) {
          setError(field as keyof EmployeeFormData, { message: messages[0] })
        }
      }
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: error.response?.data?.message || "Terjadi kesalahan",
        confirmButtonColor: "#dc2626",
      })
    }
  }

  if (fetchLoading) return <Spinner text="Memuat data..." className="h-64" />

  const inputClass = (field: keyof EmployeeFormData) =>
    `w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${errors[field] ? "border-red-400" : "border-gray-300 dark:border-gray-600"}`

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">{isEdit ? "Edit Karyawan" : "Tambah Karyawan"}</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-3xl">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 md:p-6">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">Data Pribadi</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">NIP {isEdit ? <span className="text-red-500">*</span> : <span className="text-gray-400 dark:text-gray-500 font-normal">(Otomatis)</span>}</label>
              <input type="text" {...register("employee_id")} disabled={!isEdit}
                className={inputClass("employee_id") + " disabled:bg-gray-100 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"}
                placeholder={isEdit ? "" : "Dibuat otomatis oleh sistem"} />
              {errors.employee_id && <p className="text-red-500 text-xs mt-1">{errors.employee_id.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Masuk <span className="text-red-500">*</span></label>
              <input type="date" {...register("hire_date")} className={inputClass("hire_date")} />
              {errors.hire_date && <p className="text-red-500 text-xs mt-1">{errors.hire_date.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Depan <span className="text-red-500">*</span></label>
              <input type="text" {...register("first_name")} className={inputClass("first_name")} placeholder="John" />
              {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Belakang <span className="text-red-500">*</span></label>
              <input type="text" {...register("last_name")} className={inputClass("last_name")} placeholder="Doe" />
              {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name.message}</p>}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 md:p-6">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">Data Akun & Kontak</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!isEdit && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
                <input type="email" {...register("email")} className={inputClass("email")} placeholder="john@example.com" />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Password default: <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">password123</code></p>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
              <input type="text" {...register("phone")} className={inputClass("phone")} placeholder="081234567890" />
            </div>
            {isEdit && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status <span className="text-red-500">*</span></label>
                <select {...register("status")} className={inputClass("status")}>
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                  <option value="resigned">Resign</option>
                </select>
              </div>
            )}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
              <textarea {...register("address")} rows={3}
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                placeholder="Jl. Contoh No. 123" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 md:p-6">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">Data Perusahaan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Departemen</label>
              <select {...register("department_id")} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
                <option value="">Pilih Departemen</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jabatan</label>
              <select {...register("position_id")} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
                <option value="">Pilih Jabatan</option>
                {positions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? "Simpan Perubahan" : "Tambah Karyawan"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate("/employees")}>Batal</Button>
        </div>
      </form>
    </div>
  )
}
