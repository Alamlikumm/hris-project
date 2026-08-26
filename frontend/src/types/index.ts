export interface User {
  id: number
  name: string
  email: string
  employee_id?: number
  roles?: string[]
  permissions?: string[]
}

export interface Employee {
  id: number
  employee_id: string
  user_id: number
  first_name: string
  last_name: string
  full_name: string
  phone: string | null
  address: string | null
  hire_date: string
  status: EmployeeStatus
  tax_status?: string
  work_shift_id?: number
  department?: Department
  position?: Position
  user?: User
  work_shift?: WorkShift
  created_at: string
  updated_at: string
}

export type EmployeeStatus = "active" | "inactive" | "resigned"

export interface Department {
  id: number
  name: string
  code: string
  description: string | null
  employees_count?: number
  manager?: Employee
}

export interface Position {
  id: number
  name: string
  code: string
  salary_min: number
  salary_max: number
  employees_count?: number
}

export interface WorkShift {
  id: number
  name: string
  start_time: string
  end_time: string
  is_default: boolean
}

export interface Attendance {
  id: number
  employee_id: number
  work_shift_id: number | null
  date: string
  clock_in: string | null
  clock_out: string | null
  status: AttendanceStatus
  notes: string | null
  clock_in_lat: number | null
  clock_in_lng: number | null
  clock_in_photo: string | null
  clock_out_lat: number | null
  clock_out_lng: number | null
  clock_out_photo: string | null
  employee?: Employee
  work_shift?: WorkShift
}

export type AttendanceStatus = "present" | "late" | "absent" | "leave" | "permission"

export interface Leave {
  id: number
  employee_id: number
  approved_by: number | null
  type: LeaveType
  start_date: string
  end_date: string
  total_days: number
  reason: string
  status: LeaveStatus
  employee?: Employee
  approver?: Employee
}

export type LeaveType = "annual" | "sick" | "personal" | "maternity" | "other"
export type LeaveStatus = "pending" | "approved" | "rejected"

export interface SalaryComponent {
  id: number
  name: string
  type: "allowance" | "deduction"
  amount: number
  is_percentage: boolean
  is_taxable: boolean
  is_active: boolean
}

export interface PayrollDetailItem {
  name: string
  amount: number
}

export interface Payroll {
  id: number
  employee_id: number
  period: string
  basic_salary: number
  gross_salary: number
  allowances: number
  allowances_detail: PayrollDetailItem[] | null
  deductions: number
  deductions_detail: PayrollDetailItem[] | null
  overtime: number
  bpjs_kes_employee: number
  bpjs_kes_company: number
  bpjs_jht_employee: number
  bpjs_jht_company: number
  bpjs_jp_employee: number
  bpjs_jp_company: number
  bpjs_jkk: number
  bpjs_jkm: number
  pph21: number
  net_salary: number
  tax_status: string
  payment_date: string | null
  status: PayrollStatus
  employee?: Employee
}

export type PayrollStatus = "draft" | "paid" | "cancelled"

export interface Overtime {
  id: number
  employee_id: number
  date: string
  start_time: string
  end_time: string
  duration_hours: number
  reason: string
  status: OvertimeStatus
  approved_by: number | null
  overtime_amount: number
  employee?: Employee
  approver?: Employee
  created_at: string
}

export type OvertimeStatus = "pending" | "approved" | "rejected"

export interface JobVacancy {
  id: number
  title: string
  department_id: number | null
  position_id: number | null
  description: string
  requirements: string | null
  employment_type: EmploymentType
  salary_min: number | null
  salary_max: number | null
  status: VacancyStatus
  posted_at: string | null
  closed_at: string | null
  department?: Department
  position?: Position
  applicants_count?: number
}

export type EmploymentType = "full_time" | "part_time" | "contract" | "intern"
export type VacancyStatus = "open" | "closed" | "on_hold"

export interface Applicant {
  id: number
  job_vacancy_id: number
  name: string
  email: string
  phone: string | null
  resume_path: string | null
  cover_letter: string | null
  status: ApplicantStatus
  notes: string | null
  interview_date: string | null
  applied_at: string
  job_vacancy?: JobVacancy
}

export type ApplicantStatus = "applied" | "screening" | "interview" | "offering" | "hired" | "rejected"

export interface Offboarding {
  id: number
  employee_id: number
  resignation_date: string
  last_working_date: string
  reason: string | null
  exit_interview_notes: string | null
  checklist: Record<string, boolean>
  status: "in_progress" | "completed"
  employee?: Employee
}

export interface DashboardStats {
  total_employees: number
  present_today: number
  pending_leaves: number
  monthly_payroll: number
  attendance_chart: {
    date: string
    present: number
    absent: number
  }[]
  department_distribution?: { name: string; count: number }[]
  leave_distribution?: { name: string; count: number }[]
  payroll_trend?: { period: string; total: number }[]
}

export interface AttendanceChartDay {
  date: string
  present: number
  absent: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta?: {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number
    to: number
  }
}

export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface EmployeeFormData {
  employee_id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  address: string
  hire_date: string
  department_id: string
  position_id: string
  status: EmployeeStatus
}

export interface LeaveFormData {
  type: LeaveType
  start_date: string
  end_date: string
  reason: string
}
