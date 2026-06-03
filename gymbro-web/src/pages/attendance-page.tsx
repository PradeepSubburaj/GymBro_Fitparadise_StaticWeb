import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { attendanceApi, membersApi } from '../services/gym-api'
import type { AttendanceRow } from '../types/models'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { StatCard } from '../components/ui/stat-card'
import { DataTable } from '../components/ui/data-table'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { formatDate, formatDateTime } from '../lib/format'

export function AttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [memberId, setMemberId] = useState('')
  const [status, setStatus] = useState('present')
  const [isLate, setIsLate] = useState(false)
  const queryClient = useQueryClient()

  const summaryQuery = useQuery({ queryKey: ['attendance-summary'], queryFn: attendanceApi.summary })
  const listQuery = useQuery({
    queryKey: ['attendance', date],
    queryFn: () => attendanceApi.list({ page: 1, pageSize: 100, date }),
  })
  const membersQuery = useQuery({ queryKey: ['members-lookup'], queryFn: () => membersApi.list({ page: 1, pageSize: 200 }) })

  const markMutation = useMutation({
    mutationFn: () =>
      attendanceApi.mark({
        memberId: Number(memberId),
        attendanceDate: date,
        status,
        isLate,
        checkInAt: new Date().toISOString(),
      }),
    onSuccess: () => {
      toast.success('Attendance marked')
      queryClient.invalidateQueries({ queryKey: ['attendance'] })
      queryClient.invalidateQueries({ queryKey: ['attendance-summary'] })
    },
    onError: () => toast.error('Could not mark attendance'),
  })

  const columns = useMemo(
    () => [
      { header: 'Member', key: 'member', render: (row: AttendanceRow) => row.memberName },
      { header: 'Date', key: 'date', render: (row: AttendanceRow) => formatDate(row.attendanceDate) },
      { header: 'Status', key: 'status', render: (row: AttendanceRow) => <Badge label={row.status} /> },
      { header: 'Check-in', key: 'in', render: (row: AttendanceRow) => formatDateTime(row.checkInAt) },
      { header: 'Check-out', key: 'out', render: (row: AttendanceRow) => formatDateTime(row.checkOutAt) },
      { header: 'Late', key: 'late', render: (row: AttendanceRow) => (row.isLate ? 'Yes' : 'No') },
    ],
    [],
  )

  return (
    <div>
      <PageHeader title="Attendance" subtitle="Daily check-in/check-out and consistency tracking." />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Present today" value={summaryQuery.data?.totalPresentToday ?? '-'} />
        <StatCard label="Active members" value={summaryQuery.data?.totalMembers ?? '-'} />
        <StatCard label="Present %" value={`${summaryQuery.data?.presentPercentage ?? 0}%`} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Quick mark attendance</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Date</label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Member</label>
                <select className="input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
                  <option value="">Select member</option>
                  {(membersQuery.data?.items ?? []).map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Status</label>
                <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="present">present</option>
                  <option value="absent">absent</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={isLate} onChange={(e) => setIsLate(e.target.checked)} /> Late check-in
              </label>
              <Button className="w-full" onClick={() => markMutation.mutate()} disabled={!memberId || markMutation.isPending}>
                Save attendance
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Daily attendance list</h2>
              <Input type="date" className="w-44" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <DataTable columns={columns} data={listQuery.data?.items ?? []} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

