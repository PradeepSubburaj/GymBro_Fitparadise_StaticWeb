import { Outlet, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/app-shell'
import { ProtectedRoute } from './components/layout/protected-route'
import { LandingPage } from './pages/landing-page'
import { LoginPage } from './pages/login-page'
import { RegisterPage } from './pages/register-page'
import { ForgotPasswordPage } from './pages/forgot-password-page'
import { ResetPasswordPage } from './pages/reset-password-page'
import { DashboardPage } from './pages/dashboard-page'
import { EnquiriesPage } from './pages/enquiries-page'
import { MembersPage } from './pages/members-page'
import { MemberDetailsPage } from './pages/member-details-page'
import { AttendancePage } from './pages/attendance-page'
import { MembershipsPage } from './pages/memberships-page'
import { PaymentsPage } from './pages/payments-page'
import { TrainersPage } from './pages/trainers-page'
import { ClassesPage } from './pages/classes-page'
import { LeaderboardPage } from './pages/leaderboard-page'
import { ReportsPage } from './pages/reports-page'
import { SettingsPage } from './pages/settings-page'
import { ProfilePage } from './pages/profile-page'

function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <AppShell>
        <Outlet />
      </AppShell>
    </ProtectedRoute>
  )
}

function NotFoundPage() {
  return <div className="p-6 text-sm">Page not found.</div>
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route
          path="/enquiries"
          element={
            <ProtectedRoute roles={['Admin', 'Staff', 'Trainer']}>
              <EnquiriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/members"
          element={
            <ProtectedRoute roles={['Admin', 'Staff', 'Trainer']}>
              <MembersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/members/:id"
          element={
            <ProtectedRoute roles={['Admin', 'Staff', 'Trainer']}>
              <MemberDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attendance"
          element={
            <ProtectedRoute roles={['Admin', 'Staff', 'Trainer']}>
              <AttendancePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/memberships"
          element={
            <ProtectedRoute roles={['Admin', 'Staff']}>
              <MembershipsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments"
          element={
            <ProtectedRoute roles={['Admin', 'Staff']}>
              <PaymentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trainers"
          element={
            <ProtectedRoute roles={['Admin', 'Staff']}>
              <TrainersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/classes"
          element={
            <ProtectedRoute roles={['Admin', 'Staff', 'Trainer']}>
              <ClassesPage />
            </ProtectedRoute>
          }
        />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route
          path="/reports"
          element={
            <ProtectedRoute roles={['Admin', 'Staff']}>
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App

