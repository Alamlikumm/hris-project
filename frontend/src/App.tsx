import { useEffect, lazy, Suspense, type ReactNode } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useAuthStore } from "./stores/authStore"
import { usePermission } from "./hooks/usePermission"
import DashboardLayout from "./components/layout/DashboardLayout"
import Spinner from "./components/ui/Spinner"

const LoginPage = lazy(() => import("./pages/auth/LoginPage"))
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"))
const EmployeeListPage = lazy(() => import("./pages/employees/EmployeeListPage"))
const EmployeeFormPage = lazy(() => import("./pages/employees/EmployeeFormPage"))
const AttendancePage = lazy(() => import("./pages/attendance/AttendancePage"))
const LeavePage = lazy(() => import("./pages/leaves/LeavePage"))
const PayrollPage = lazy(() => import("./pages/payroll/PayrollPage"))
const DepartmentPage = lazy(() => import("./pages/master-data/DepartmentPage"))
const PositionPage = lazy(() => import("./pages/master-data/PositionPage"))
const WorkShiftPage = lazy(() => import("./pages/master-data/WorkShiftPage"))
const SalaryComponentPage = lazy(() => import("./pages/master-data/SalaryComponentPage"))
const OvertimePage = lazy(() => import("./pages/overtime/OvertimePage"))
const RecruitmentPage = lazy(() => import("./pages/recruitment/RecruitmentPage"))
const OffboardingPage = lazy(() => import("./pages/offboarding/OffboardingPage"))
const ProfilePage = lazy(() => import("./pages/profile/ProfilePage"))
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"))

function PrivateRoute({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user)
  const loading = useAuthStore((s) => s.loading)
  if (loading) return <Spinner size="lg" text="Memuat..." className="min-h-screen" />
  return user ? <>{children}</> : <Navigate to="/login" />
}

function PermissionRoute({ permission, children }: { permission: string; children: ReactNode }) {
  const { can, isAdmin } = usePermission()
  if (isAdmin() || can(permission)) return <>{children}</>
  return <Navigate to="/" />
}

function AuthInit({ children }: { children: ReactNode }) {
  const checkAuth = useAuthStore((s) => s.checkAuth)
  useEffect(() => { checkAuth() }, [checkAuth])
  return <>{children}</>
}

function SuspenseWrapper({ children }: { children: ReactNode }) {
  return <Suspense fallback={<Spinner size="lg" text="Memuat halaman..." className="h-64" />}>{children}</Suspense>
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthInit>
        <Routes>
          <Route path="/login" element={<SuspenseWrapper><LoginPage /></SuspenseWrapper>} />
          <Route element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
            <Route index element={<SuspenseWrapper><DashboardPage /></SuspenseWrapper>} />
            <Route path="employees" element={<SuspenseWrapper><PermissionRoute permission="view-employees"><EmployeeListPage /></PermissionRoute></SuspenseWrapper>} />
            <Route path="employees/new" element={<SuspenseWrapper><PermissionRoute permission="create-employees"><EmployeeFormPage /></PermissionRoute></SuspenseWrapper>} />
            <Route path="employees/:id/edit" element={<SuspenseWrapper><PermissionRoute permission="edit-employees"><EmployeeFormPage /></PermissionRoute></SuspenseWrapper>} />
            <Route path="attendance" element={<SuspenseWrapper><AttendancePage /></SuspenseWrapper>} />
            <Route path="leaves" element={<SuspenseWrapper><LeavePage /></SuspenseWrapper>} />
            <Route path="payroll" element={<SuspenseWrapper><PermissionRoute permission="view-payroll"><PayrollPage /></PermissionRoute></SuspenseWrapper>} />
            <Route path="overtime" element={<SuspenseWrapper><OvertimePage /></SuspenseWrapper>} />
            <Route path="recruitment" element={<SuspenseWrapper><PermissionRoute permission="manage-recruitment"><RecruitmentPage /></PermissionRoute></SuspenseWrapper>} />
            <Route path="offboarding" element={<SuspenseWrapper><PermissionRoute permission="manage-offboarding"><OffboardingPage /></PermissionRoute></SuspenseWrapper>} />
            {/* Master Data */}
            <Route path="master-data/departments" element={<SuspenseWrapper><PermissionRoute permission="view-departments"><DepartmentPage /></PermissionRoute></SuspenseWrapper>} />
            <Route path="master-data/positions" element={<SuspenseWrapper><PermissionRoute permission="view-positions"><PositionPage /></PermissionRoute></SuspenseWrapper>} />
            <Route path="master-data/shifts" element={<SuspenseWrapper><PermissionRoute permission="manage-shifts"><WorkShiftPage /></PermissionRoute></SuspenseWrapper>} />
            <Route path="master-data/salary-components" element={<SuspenseWrapper><PermissionRoute permission="manage-salary-components"><SalaryComponentPage /></PermissionRoute></SuspenseWrapper>} />
            
            {/* Self-service profile */}
            <Route path="profile" element={<SuspenseWrapper><ProfilePage /></SuspenseWrapper>} />
          </Route>
          
          {/* Catch-all 404 Route */}
          <Route path="*" element={<SuspenseWrapper><NotFoundPage /></SuspenseWrapper>} />
        </Routes>
      </AuthInit>
    </BrowserRouter>
  )
}

export default AppRoutes
