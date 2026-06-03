export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  errors?: Record<string, string>
}

export interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}

export interface DashboardSummary {
  totalMembers: number
  activeMembers: number
  newEnquiriesToday: number
  newEnquiriesWeek: number
  renewalsDueSoon: number
  todayAttendanceCount: number
  pendingPayments: number
  monthlyRevenue: number
  topLeaderboard: LeaderboardEntry[]
  latestAchievements: Achievement[]
  upcomingClasses: GymClass[]
  attendanceTrend: DailyAttendancePoint[]
  revenueTrend: MonthlyRevenuePoint[]
}

export interface TrainerDashboard {
  assignedMembers: number
  todaysSessions: number
  attendanceThisWeek: number
  taskProgress: number
  recentUpdates: Achievement[]
}

export interface MemberDashboard {
  membershipStatus: string
  expiryDate?: string
  attendanceThisMonth: number
  assignedTrainer?: string
  totalPoints: number
  totalStars: number
  achievements: Achievement[]
}

export interface Enquiry {
  id: number
  fullName: string
  phone: string
  email?: string
  goal?: string
  preferredPlan?: string
  source: string
  status: string
  followUpDate?: string
  assignedStaffUserId?: number
  assignedStaffName?: string
  remarks?: string
  convertedMemberId?: number
  createdAt: string
  comments?: EnquiryComment[]
}

export interface EnquiryComment {
  id: number
  comment: string
  createdBy?: string
  createdAt: string
}

export interface Member {
  id: number
  membershipNumber: string
  fullName: string
  phone: string
  email?: string
  membershipStatus: string
  joiningDate: string
  expiryDate?: string
  assignedTrainerName?: string
  profilePhotoUrl?: string
}

export interface MemberDetails {
  id: number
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
  assignedTrainerName?: string
  profilePhotoUrl?: string
  attendanceHistory: AttendanceRow[]
  paymentHistory: Payment[]
  achievementHistory: Achievement[]
}

export interface AttendanceRow {
  id: number
  memberId: number
  memberName: string
  attendanceDate: string
  checkInAt?: string
  checkOutAt?: string
  status: string
  isLate: boolean
  notes?: string
}

export interface DailyAttendancePoint {
  date: string
  presentCount: number
}

export interface AttendanceSummary {
  totalPresentToday: number
  totalMembers: number
  presentPercentage: number
  trend: DailyAttendancePoint[]
}

export interface MembershipPlan {
  id: number
  planName: string
  durationDays: number
  price: number
  benefits?: string
  freezeDays: number
  renewalGraceDays: number
  isActive: boolean
}

export interface Membership {
  id: number
  memberId: number
  memberName: string
  planId: number
  planName: string
  startDate: string
  endDate: string
  status: string
  amount: number
  paidAmount: number
  dueAmount: number
}

export interface Payment {
  id: number
  memberId: number
  memberName: string
  membershipId?: number
  amount: number
  paymentDate: string
  paymentMode: string
  referenceNumber?: string
  status: string
  notes?: string
  isRefund: boolean
}

export interface PendingDue {
  memberId: number
  memberName: string
  amount: number
  paidAmount: number
  dueAmount: number
  endDate: string
}

export interface MonthlyRevenuePoint {
  monthLabel: string
  revenue: number
}

export interface Trainer {
  id: number
  userId?: number
  fullName: string
  email?: string
  phone?: string
  specialty?: string
  notes?: string
  isActive: boolean
  assignedMembers: number
}

export interface TrainerPerformance {
  trainerId: number
  trainerName: string
  assignedMembers: number
  activeMembers: number
  monthlySessions: number
}

export interface GymClass {
  id: number
  className: string
  description?: string
  trainerId?: number
  trainerName?: string
  classDate: string
  startTime: string
  endTime: string
  capacity: number
  occupancy: number
  isCancelled: boolean
  isRecurring: boolean
  recurrenceRule?: string
}

export interface Achievement {
  id: number
  memberId: number
  memberName: string
  category: string
  title: string
  description?: string
  stars: number
  points: number
  photoUrl?: string
  dateEarned: string
  awardedByName?: string
}

export interface LeaderboardEntry {
  rankNo: number
  memberId: number
  memberName: string
  membershipNumber: string
  badge: string
  totalPoints: number
  stars: number
  profilePhotoUrl?: string
}

export interface CountReportItem {
  label: string
  count: number
}

export interface RevenueReportItem {
  label: string
  value: number
}

export interface UserProfile {
  id: number
  fullName: string
  email: string
  phone?: string
  roleName: string
  isWhatsAppNumber: boolean
  enableWhatsAppNotifications: boolean
  preferredNotificationChannel: 'app' | 'email' | 'sms' | 'whatsapp'
}

export interface Settings {
  enableRenewalNotifications: boolean
  enableAttendanceAlerts: boolean
  enableWhatsAppNotifications: boolean
  isWhatsAppNumber: boolean
  preferredNotificationChannel: 'app' | 'email' | 'sms' | 'whatsapp'
  theme: 'light' | 'dark' | 'system'
}



