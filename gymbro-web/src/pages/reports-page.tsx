import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { reportsApi } from '../services/gym-api'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { DataTable } from '../components/ui/data-table'
import { Input } from '../components/ui/input'
import { formatCurrency, formatDate } from '../lib/format'
import type { LeaderboardEntry, PendingDue, TrainerPerformance } from '../types/models'

export function ReportsPage() {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const params = {
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  }

  const enquiriesQuery = useQuery({ queryKey: ['report-enquiries', params], queryFn: () => reportsApi.enquiries(params) })
  const joinedQuery = useQuery({ queryKey: ['report-joined', params], queryFn: () => reportsApi.joinedMembers(params) })
  const attendanceQuery = useQuery({ queryKey: ['report-attendance', params], queryFn: () => reportsApi.attendance(params) })
  const revenueQuery = useQuery({ queryKey: ['report-revenue', params], queryFn: () => reportsApi.revenue(params) })
  const renewalsQuery = useQuery({ queryKey: ['report-renewals'], queryFn: reportsApi.renewals })
  const trainerQuery = useQuery({ queryKey: ['report-trainer-performance'], queryFn: reportsApi.trainerPerformance })
  const leaderboardQuery = useQuery({ queryKey: ['report-leaderboard', params], queryFn: () => reportsApi.leaderboard(params) })
  const expiryQuery = useQuery({ queryKey: ['report-expiry'], queryFn: reportsApi.membershipExpiry })

  return (
    <div>
      <PageHeader title="Reports" subtitle="Business-level reports for a local gym owner and front desk team." />

      <Card className="mb-4">
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Start date</label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">End date</label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="text-sm text-slate-500">Filters apply to enquiries, joined members, attendance, revenue, and leaderboard reports.</div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Enquiry pipeline</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={enquiriesQuery.data ?? []} dataKey="count" nameKey="label" outerRadius={110} fill="#1ba885" />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Revenue report</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueQuery.data ?? []}>
                  <CartesianGrid strokeDasharray="4 4" />
                  <XAxis dataKey="label" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardContent>
            <h2 className="mb-3 font-display text-lg font-semibold">Joined members report</h2>
            <DataTable
              columns={[
                { header: 'Month', key: 'label', render: (row: { label: string; count: number }) => row.label },
                { header: 'Count', key: 'count', render: (row: { label: string; count: number }) => row.count },
              ]}
              data={joinedQuery.data ?? []}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-3 font-display text-lg font-semibold">Attendance report</h2>
            <DataTable
              columns={[
                { header: 'Date', key: 'date', render: (row: { date: string; presentCount: number }) => formatDate(row.date) },
                { header: 'Present count', key: 'count', render: (row: { date: string; presentCount: number }) => row.presentCount },
              ]}
              data={attendanceQuery.data ?? []}
            />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardContent>
            <h2 className="mb-3 font-display text-lg font-semibold">Renewals due</h2>
            <DataTable
              columns={[
                { header: 'Member', key: 'memberName', render: (row: PendingDue) => row.memberName },
                { header: 'Due', key: 'dueAmount', render: (row: PendingDue) => formatCurrency(row.dueAmount) },
                { header: 'Expiry', key: 'endDate', render: (row: PendingDue) => formatDate(row.endDate) },
              ]}
              data={renewalsQuery.data ?? []}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-3 font-display text-lg font-semibold">Trainer performance</h2>
            <DataTable
              columns={[
                { header: 'Trainer', key: 'trainerName', render: (row: TrainerPerformance) => row.trainerName },
                { header: 'Assigned', key: 'assignedMembers', render: (row: TrainerPerformance) => row.assignedMembers },
                { header: 'Active', key: 'activeMembers', render: (row: TrainerPerformance) => row.activeMembers },
                { header: 'Sessions', key: 'monthlySessions', render: (row: TrainerPerformance) => row.monthlySessions },
              ]}
              data={trainerQuery.data ?? []}
            />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardContent>
            <h2 className="mb-3 font-display text-lg font-semibold">Leaderboard report</h2>
            <DataTable
              columns={[
                { header: 'Rank', key: 'rankNo', render: (row: LeaderboardEntry) => `#${row.rankNo}` },
                { header: 'Member', key: 'memberName', render: (row: LeaderboardEntry) => row.memberName },
                { header: 'Points', key: 'totalPoints', render: (row: LeaderboardEntry) => row.totalPoints },
                { header: 'Badge', key: 'badge', render: (row: LeaderboardEntry) => row.badge },
              ]}
              data={leaderboardQuery.data ?? []}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-3 font-display text-lg font-semibold">Membership expiry report</h2>
            <DataTable
              columns={[
                { header: 'Member', key: 'fullName', render: (row: { fullName: string }) => row.fullName },
                { header: 'Membership #', key: 'membershipNumber', render: (row: { membershipNumber: string }) => row.membershipNumber },
                { header: 'Status', key: 'membershipStatus', render: (row: { membershipStatus: string }) => row.membershipStatus },
                { header: 'Expiry', key: 'expiryDate', render: (row: { expiryDate?: string }) => formatDate(row.expiryDate) },
              ]}
              data={expiryQuery.data ?? []}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

