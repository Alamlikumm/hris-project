import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
})

export type LoginFormData = z.infer<typeof loginSchema>

export const employeeFormSchema = z.object({
  employee_id: z.string().optional(),
  first_name: z.string().min(1, "Nama depan wajib diisi"),
  last_name: z.string().min(1, "Nama belakang wajib diisi"),
  email: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  hire_date: z.string().min(1, "Tanggal masuk wajib diisi"),
  department_id: z.string().optional(),
  position_id: z.string().optional(),
  status: z.string().optional(),
})

export type EmployeeFormData = z.infer<typeof employeeFormSchema>

export const leaveSchema = z.object({
  type: z.enum(["annual", "sick", "personal", "maternity", "other"]),
  start_date: z.string().min(1, "Tanggal mulai wajib diisi"),
  end_date: z.string().min(1, "Tanggal selesai wajib diisi"),
  reason: z.string().min(1, "Alasan wajib diisi").max(500, "Alasan maksimal 500 karakter"),
}).refine(
  (data) => !data.start_date || !data.end_date || data.end_date >= data.start_date,
  { message: "Tanggal selesai harus setelah tanggal mulai", path: ["end_date"] },
)

export type LeaveFormData = z.infer<typeof leaveSchema>
