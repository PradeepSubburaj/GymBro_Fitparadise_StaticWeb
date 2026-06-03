import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAuth } from '../contexts/auth-context'
import { dashboardApi } from '../services/gym-api'
import { Card, CardContent } from '../components/ui/card'
import { PageHeader } from '../components/ui/page-header'
import { StatCard } from '../components/ui/stat-card'
import { Badge } from '../components/ui/badge'
import { EmptyState } from '../components/ui/empty-state'
import { formatCurrency, formatDate } from '../lib/format'
import type { DashboardSummary, MemberDashboard, TrainerDashboard } from '../types/models'

export function DashboardPage() {
  const { role } = useAuth()

  const query = useQuery({
    queryKey: ['dashboard', role],
    queryFn: async () => {
      if (role === 'Trainer') return dashboardApi.trainer()
      if (role === 'Member') return dashboardApi.member()
      return dashboardApi.admin()
    },
    enabled: Boolean(role),
  })

  const title = useMemo(() => {
    if (role === 'Trainer') return 'Trainer Dashboard'
    if (role === 'Member') return 'Member Dashboard'
    return 'Gym Operations Dashboard'
  }, [role])

  if (query.isLoading) {
    return <div className="text-sm text-slate-500">Loading dashboard...</div>
  }

  if (!query.data) {
    return <EmptyState title="No dashboard data" description="Check API connectivity and try again." />
  }

  if (role === 'Trainer') {
    const data = query.data as TrainerDashboard

    return (
      <div>
        <PageHeader title={title} subtitle="Assigned members, sessions, and progress updates." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Assigned members" value={data.assignedMembers} />
          <StatCard label="Today's sessions" value={data.todaysSessions} />
          <StatCard label="Attendance this week" value={data.attendanceThisWeek} />
          <StatCard label="Achievement updates" value={data.taskProgress} />
        </div>

        <Card className="mt-6">
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Recent member achievements</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {data.recentUpdates.map((item) => (
                <div key={item.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{item.memberName}</p>
                    <Badge label={item.category} />
                  </div>
                  <p className="mt-1 text-sm">{item.title}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (role === 'Member') {
    const data = query.data as MemberDashboard

    return (
      <div>
        <PageHeader title={title} subtitle="Track your plan, attendance, and stars." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Membership status" value={data.membershipStatus} />
          <StatCard label="Expiry date" value={formatDate(data.expiryDate)} />
          <StatCard label="Attendance this month" value={data.attendanceThisMonth} />
          <StatCard label="Total points" value={data.totalPoints} />
        </div>

        <Card className="mt-6">
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Achievements</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {data.achievements.map((achievement) => (
                <div key={achievement.id} className="rounded-xl border border-border p-3">
                  <p className="text-sm text-slate-500">{formatDate(achievement.dateEarned)}</p>
                  <p className="mt-1 font-semibold">{achievement.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{achievement.points} points • {achievement.stars} stars</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const data = query.data as DashboardSummary

  return (
    <div>
      <PageHeader title={title} subtitle="Useful summaries for admin and reception desk staff." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total members" value={data.totalMembers} />
        <StatCard label="Active members" value={data.activeMembers} />
        <StatCard label="New enquiries (today/week)" value={`${data.newEnquiriesToday} / ${data.newEnquiriesWeek}`} />
        <StatCard label="Renewals due soon" value={data.renewalsDueSoon} />
        <StatCard label="Today's attendance" value={data.todayAttendanceCount} />
        <StatCard label="Pending payments" value={data.pendingPayments} />
        <StatCard label="Monthly revenue" value={formatCurrency(data.monthlyRevenue)} />
        <StatCard label="Top leaderboard entries" value={data.topLeaderboard.length} />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Attendance trend</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.attendanceTrend}>
                  <CartesianGrid strokeDasharray="4 4" />
                  <XAxis dataKey="date" tickFormatter={(value) => formatDate(value).slice(0, 6)} />
                  <YAxis />
                  <Tooltip />
                  <Area dataKey="presentCount" stroke="#1ba885" fill="#65debf" fillOpacity={0.35} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Revenue trend</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.revenueTrend}>
                  <CartesianGrid strokeDasharray="4 4" />
                  <XAxis dataKey="monthLabel" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Top leaderboard</h2>
            <div className="mt-4 space-y-3">
              {data.topLeaderboard.map((entry) => (
                <div key={entry.memberId} className="flex items-center justify-between rounded-xl border border-border p-3">
                  <div>
                    <p className="font-semibold">#{entry.rankNo} {entry.memberName}</p>
                    <p className="text-sm text-slate-500">{entry.totalPoints} points • {entry.stars} stars</p>
                  </div>
                  <Badge label={entry.badge} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Latest achievements</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {data.latestAchievements.map((achievement) => (
                <div key={achievement.id} className="rounded-xl border border-border p-3">
                  {achievement.photoUrl ? (
                    <img src={achievement.photoUrl} alt={achievement.title} className="h-28 w-full rounded-lg object-cover" />
                  ) : null}
                  <p className="mt-2 text-xs text-slate-500">{formatDate(achievement.dateEarned)}</p>
                  <p className="font-semibold">{achievement.title}</p>
                  <p className="text-sm text-slate-500">{achievement.memberName}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
