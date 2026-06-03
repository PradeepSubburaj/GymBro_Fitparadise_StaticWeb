import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { Upload } from 'lucide-react'
import { toast } from 'sonner'
import { membersApi } from '../services/gym-api'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { DataTable } from '../components/ui/data-table'
import { Input } from '../components/ui/input'
import { formatDate, formatDateTime, formatCurrency } from '../lib/format'
import type { Achievement, AttendanceRow, Payment } from '../types/models'

export function MemberDetailsPage() {
  const params = useParams<{ id: string }>()
  const memberId = Number(params.id)
  const queryClient = useQueryClient()
  const [file, setFile] = useState<File | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['member', memberId],
    queryFn: () => membersApi.byId(memberId),
    enabled: Number.isFinite(memberId),
  })

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('No file selected')
      return membersApi.uploadPhoto(memberId, file)
    },
    onSuccess: () => {
      toast.success('Profile photo uploaded')
      setFile(null)
      queryClient.invalidateQueries({ queryKey: ['member', memberId] })
      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
    onError: () => toast.error('Upload failed'),
  })

  const attendanceColumns = useMemo(
    () => [
      { header: 'Date', key: 'date', render: (row: AttendanceRow) => formatDate(row.attendanceDate) },
      { header: 'Status', key: 'status', render: (row: AttendanceRow) => <Badge label={row.status} /> },
      { header: 'Check-in', key: 'in', render: (row: AttendanceRow) => formatDateTime(row.checkInAt) },
      { header: 'Check-out', key: 'out', render: (row: AttendanceRow) => formatDateTime(row.checkOutAt) },
    ],
    [],
  )

  const paymentColumns = useMemo(
    () => [
      { header: 'Date', key: 'date', render: (row: Payment) => formatDate(row.paymentDate) },
      { header: 'Amount', key: 'amount', render: (row: Payment) => formatCurrency(row.amount) },
      { header: 'Mode', key: 'mode', render: (row: Payment) => row.paymentMode },
      { header: 'Status', key: 'status', render: (row: Payment) => <Badge label={row.status} /> },
    ],
    [],
  )

  const achievementColumns = useMemo(
    () => [
      { header: 'Date', key: 'date', render: (row: Achievement) => formatDate(row.dateEarned) },
      { header: 'Title', key: 'title', render: (row: Achievement) => row.title },
      { header: 'Category', key: 'category', render: (row: Achievement) => <Badge label={row.category} /> },
      { header: 'Points', key: 'points', render: (row: Achievement) => `${row.points} / ${row.stars}★` },
    ],
    [],
  )

  if (isLoading) return <p className="text-sm text-slate-500">Loading member...</p>
  if (!data) return <p className="text-sm text-rose-600">Member not found</p>

  return (
    <div>
      <PageHeader title={data.fullName} subtitle={`Membership #${data.membershipNumber}`} />

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              <p><span className="font-semibold">Phone:</span> {data.phone}</p>
              <p><span className="font-semibold">Email:</span> {data.email ?? '-'}</p>
              <p><span className="font-semibold">Status:</span> <Badge label={data.membershipStatus} /></p>
              <p><span className="font-semibold">Trainer:</span> {data.assignedTrainerName ?? '-'}</p>
              <p><span className="font-semibold">Joining:</span> {formatDate(data.joiningDate)}</p>
              <p><span className="font-semibold">Expiry:</span> {formatDate(data.expiryDate)}</p>
              <p className="sm:col-span-2"><span className="font-semibold">Medical:</span> {data.medicalRemarks ?? '-'}</p>
              <p className="sm:col-span-2"><span className="font-semibold">Notes:</span> {data.notes ?? '-'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <p className="font-display text-lg font-semibold">Profile photo</p>
            <div className="mt-3 overflow-hidden rounded-xl border border-border">
              {data.profilePhotoUrl ? (
                <img src={data.profilePhotoUrl} alt={data.fullName} className="h-56 w-full object-cover" />
              ) : (
                <div className="flex h-56 items-center justify-center text-sm text-slate-500">No photo uploaded</div>
              )}
            </div>
            <div className="mt-3 space-y-2">
              <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <Button className="w-full" onClick={() => uploadMutation.mutate()} disabled={!file || uploadMutation.isPending}>
                <Upload size={14} /> Upload photo
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardContent>
            <p className="mb-3 font-display text-lg font-semibold">Attendance history</p>
            <DataTable columns={attendanceColumns} data={data.attendanceHistory} />
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <p className="mb-3 font-display text-lg font-semibold">Payment history</p>
            <DataTable columns={paymentColumns} data={data.paymentHistory} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardContent>
          <p className="mb-3 font-display text-lg font-semibold">Achievement history</p>
          <DataTable columns={achievementColumns} data={data.achievementHistory} />
        </CardContent>
      </Card>
    </div>
  )
}

