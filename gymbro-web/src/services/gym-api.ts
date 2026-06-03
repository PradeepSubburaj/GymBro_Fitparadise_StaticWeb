import { unwrap, http } from './http'
import type {
  Achievement,
  ApiResponse,
  AttendanceRow,
  AttendanceSummary,
  CountReportItem,
  DashboardSummary,
  DailyAttendancePoint,
  Enquiry,
  GymClass,
  LeaderboardEntry,
  Member,
  MemberDashboard,
  MemberDetails,
  Membership,
  MembershipPlan,
  MonthlyRevenuePoint,
  PagedResult,
  Payment,
  PendingDue,
  RevenueReportItem,
  Settings,
  Trainer,
  TrainerDashboard,
  TrainerPerformance,
  UserProfile,
} from '../types/models'
import type { AuthSession } from '../lib/auth-storage'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  firstName: string
  lastName?: string
  email: string
  mobileNumber: string
  isWhatsAppNumber: boolean
  enableWhatsAppNotifications: boolean
  password: string
  confirmPassword: string
  roleName: string
}

export const authApi = {
  login: (payload: LoginPayload) => unwrap<AuthSession>(http.post('/auth/login', payload)),
  register: (payload: RegisterPayload) => unwrap<AuthSession>(http.post('/auth/register', payload)),
  forgotPassword: (email: string) => unwrap<null>(http.post('/auth/forgot-password', { email })),
  resetPassword: (token: string, newPassword: string) =>
    unwrap<null>(http.post('/auth/reset-password', { token, newPassword })),
  logout: (refreshToken: string) => unwrap<null>(http.post('/auth/logout', { refreshToken })),
}

export const dashboardApi = {
  admin: () => unwrap<DashboardSummary>(http.get('/dashboard/admin')),
  trainer: () => unwrap<TrainerDashboard>(http.get('/dashboard/trainer')),
  member: () => unwrap<MemberDashboard>(http.get('/dashboard/member')),
}

export interface EnquiryPayload {
  fullName: string
  phone: string
  email?: string
  goal?: string
  preferredPlan?: string
  source: string
  status: string
  followUpDate?: string
  remarks?: string
  assignedStaffUserId?: number
}

export interface PublicEnquiryPayload {
  name: string
  mobileNumber: string
  email: string
  message: string
}

export const enquiriesApi = {
  list: (params: Record<string, unknown>) =>
    unwrap<PagedResult<Enquiry>>(http.get('/enquiries', { params })),
  byId: (id: number) => unwrap<Enquiry>(http.get(`/enquiries/${id}`)),
  create: (payload: EnquiryPayload) => unwrap<number>(http.post('/enquiries', payload)),
  publicSubmit: (payload: PublicEnquiryPayload) => unwrap<number>(http.post('/enquiries/public', payload)),
  update: (id: number, payload: EnquiryPayload) => unwrap<null>(http.put(`/enquiries/${id}`, payload)),
  remove: (id: number) => unwrap<null>(http.delete(`/enquiries/${id}`)),
  addComment: (id: number, comment: string) => unwrap<null>(http.post(`/enquiries/${id}/comments`, { comment })),
  convert: (id: number, payload: { membershipNumber: string; joiningDate: string; assignedTrainerId?: number; notes?: string }) =>
    unwrap<number>(http.post(`/enquiries/${id}/convert`, payload)),
}

export interface MemberPayload {
  membershipNumber: string
  fullName: string
  phone: string
  email?: string
  dateOfBirth?: string
  gender?: string
  addressLine?: string
  city?: string
  state?: string
  postalCode?: string
  emergencyContactName?: string
  emergencyContactPhone?: string
  goal?: string
  preferredPlan?: string
  medicalRemarks?: string
  notes?: string
  joiningDate: string
  expiryDate?: string
  membershipStatus: string
  assignedTrainerId?: number
  sourceEnquiryId?: number
}

export const membersApi = {
  list: (params: Record<string, unknown>) =>
    unwrap<PagedResult<Member>>(http.get('/members', { params })),
  byId: (id: number) => unwrap<MemberDetails>(http.get(`/members/${id}`)),
  create: (payload: MemberPayload) => unwrap<number>(http.post('/members', payload)),
  update: (id: number, payload: MemberPayload) => unwrap<null>(http.put(`/members/${id}`, payload)),
  remove: (id: number) => unwrap<null>(http.delete(`/members/${id}`)),
  uploadPhoto: async (id: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    const response = await http.post<ApiResponse<{ url: string }>>(`/members/${id}/photo`, form)
    return response.data.data
  },
}

export const attendanceApi = {
  list: (params: Record<string, unknown>) =>
    unwrap<PagedResult<AttendanceRow>>(http.get('/attendance', { params })),
  summary: () => unwrap<AttendanceSummary>(http.get('/attendance/summary')),
  mark: (payload: {
    memberId: number
    attendanceDate: string
    checkInAt?: string
    checkOutAt?: string
    status: string
    isLate: boolean
    notes?: string
  }) => unwrap<number>(http.post('/attendance/mark', payload)),
  markBulk: (payload: { attendanceDate: string; items: Array<{ memberId: number; status: string; isLate: boolean }> }) =>
    unwrap<null>(http.post('/attendance/mark-bulk', payload)),
}

export const membershipsApi = {
  plans: () => unwrap<MembershipPlan[]>(http.get('/memberships/plans')),
  createPlan: (payload: {
    planName: string
    durationDays: number
    price: number
    benefits?: string
    freezeDays: number
    renewalGraceDays: number
    isActive: boolean
  }) => unwrap<number>(http.post('/memberships/plans', payload)),
  updatePlan: (id: number, payload: Record<string, unknown>) => unwrap<null>(http.put(`/memberships/plans/${id}`, payload)),
  memberships: () => unwrap<Membership[]>(http.get('/memberships')),
  assign: (payload: { memberId: number; planId: number; startDate: string; amountOverride?: number }) =>
    unwrap<number>(http.post('/memberships/assign', payload)),
  renew: (payload: { membershipId: number; newEndDate: string }) => unwrap<null>(http.post('/memberships/renew', payload)),
  freeze: (payload: { membershipId: number; freezeStartDate: string; freezeEndDate: string }) =>
    unwrap<null>(http.post('/memberships/freeze', payload)),
}

export const paymentsApi = {
  list: (params: Record<string, unknown>) => unwrap<Payment[]>(http.get('/payments', { params })),
  create: (payload: {
    memberId: number
    membershipId?: number
    amount: number
    paymentDate: string
    paymentMode: string
    referenceNumber?: string
    status: string
    notes?: string
    isRefund: boolean
  }) => unwrap<number>(http.post('/payments', payload)),
  dues: () => unwrap<PendingDue[]>(http.get('/payments/pending-dues')),
  monthlyRevenue: (months = 6) => unwrap<MonthlyRevenuePoint[]>(http.get('/payments/monthly-revenue', { params: { months } })),
}

export const trainersApi = {
  list: () => unwrap<Trainer[]>(http.get('/trainers')),
  create: (payload: Record<string, unknown>) => unwrap<number>(http.post('/trainers', payload)),
  update: (id: number, payload: Record<string, unknown>) => unwrap<null>(http.put(`/trainers/${id}`, payload)),
  remove: (id: number) => unwrap<null>(http.delete(`/trainers/${id}`)),
  performance: () => unwrap<TrainerPerformance[]>(http.get('/trainers/performance')),
}

export const classesApi = {
  list: (params: Record<string, unknown>) => unwrap<GymClass[]>(http.get('/classes', { params })),
  create: (payload: Record<string, unknown>) => unwrap<number>(http.post('/classes', payload)),
  update: (id: number, payload: Record<string, unknown>) => unwrap<null>(http.put(`/classes/${id}`, payload)),
  cancel: (id: number) => unwrap<null>(http.post(`/classes/${id}/cancel`)),
  book: (id: number, memberId: number) => unwrap<null>(http.post(`/classes/${id}/book`, { memberId })),
}

export const achievementsApi = {
  list: (params: Record<string, unknown>) => unwrap<Achievement[]>(http.get('/achievements', { params })),
  create: (payload: Record<string, unknown>) => unwrap<number>(http.post('/achievements', payload)),
  leaderboard: (params: Record<string, unknown>) => unwrap<LeaderboardEntry[]>(http.get('/achievements/leaderboard', { params })),
  uploadPhoto: async (id: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    const response = await http.post<ApiResponse<{ url: string }>>(`/achievements/${id}/photo`, form)
    return response.data.data
  },
}

export const reportsApi = {
  enquiries: (params: Record<string, unknown>) => unwrap<CountReportItem[]>(http.get('/reports/enquiries', { params })),
  joinedMembers: (params: Record<string, unknown>) => unwrap<CountReportItem[]>(http.get('/reports/joined-members', { params })),
  attendance: (params: Record<string, unknown>) => unwrap<DailyAttendancePoint[]>(http.get('/reports/attendance', { params })),
  revenue: (params: Record<string, unknown>) => unwrap<RevenueReportItem[]>(http.get('/reports/revenue', { params })),
  renewals: () => unwrap<PendingDue[]>(http.get('/reports/renewals-due')),
  trainerPerformance: () => unwrap<TrainerPerformance[]>(http.get('/reports/trainer-performance')),
  leaderboard: (params: Record<string, unknown>) => unwrap<LeaderboardEntry[]>(http.get('/reports/leaderboard', { params })),
  membershipExpiry: () => unwrap<Member[]>(http.get('/reports/membership-expiry')),
}

export const profileApi = {
  me: () => unwrap<UserProfile>(http.get('/profile/me')),
  updateMe: (payload: { fullName: string; phone?: string }) => unwrap<null>(http.put('/profile/me', payload)),
  settings: () => unwrap<Settings>(http.get('/profile/settings')),
  saveSettings: (payload: Settings) => unwrap<Settings>(http.post('/profile/settings', payload)),
}
