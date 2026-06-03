import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { classesApi, membersApi, trainersApi } from '../services/gym-api'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { DataTable } from '../components/ui/data-table'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { formatDate } from '../lib/format'
import type { GymClass } from '../types/models'

const classFormDefault = {
  className: '',
  description: '',
  trainerId: '',
  classDate: new Date().toISOString().slice(0, 10),
  startTime: '06:00:00',
  endTime: '07:00:00',
  capacity: 20,
  isRecurring: false,
  recurrenceRule: '',
}

export function ClassesPage() {
  const [form, setForm] = useState(classFormDefault)
  const [bookMemberId, setBookMemberId] = useState('')
  const [bookClassId, setBookClassId] = useState('')
  const queryClient = useQueryClient()

  const classesQuery = useQuery({ queryKey: ['classes'], queryFn: () => classesApi.list({}) })
  const trainersQuery = useQuery({ queryKey: ['trainers-lookup'], queryFn: trainersApi.list })
  const membersQuery = useQuery({ queryKey: ['members-lookup-classes'], queryFn: () => membersApi.list({ page: 1, pageSize: 200 }) })

  const createMutation = useMutation({
    mutationFn: () =>
      classesApi.create({
        ...form,
        trainerId: form.trainerId ? Number(form.trainerId) : undefined,
      }),
    onSuccess: () => {
      toast.success('Class created')
      setForm(classFormDefault)
      queryClient.invalidateQueries({ queryKey: ['classes'] })
    },
    onError: () => toast.error('Unable to create class'),
  })

  const bookMutation = useMutation({
    mutationFn: () => classesApi.book(Number(bookClassId), Number(bookMemberId)),
    onSuccess: () => {
      toast.success('Member booked')
      setBookClassId('')
      setBookMemberId('')
      queryClient.invalidateQueries({ queryKey: ['classes'] })
    },
    onError: () => toast.error('Booking failed'),
  })

  const cancelMutation = useMutation({
    mutationFn: (id: number) => classesApi.cancel(id),
    onSuccess: () => {
      toast.success('Class cancelled')
      queryClient.invalidateQueries({ queryKey: ['classes'] })
    },
    onError: () => toast.error('Could not cancel class'),
  })

  return (
    <div>
      <PageHeader title="Classes & Batches" subtitle="Create classes, assign trainers, and track occupancy." />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Create class</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Class name</label>
                <Input value={form.className} onChange={(e) => setForm((x) => ({ ...x, className: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Description</label>
                <textarea className="input min-h-20 py-2" value={form.description} onChange={(e) => setForm((x) => ({ ...x, description: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Trainer</label>
                <select className="input" value={form.trainerId} onChange={(e) => setForm((x) => ({ ...x, trainerId: e.target.value }))}>
                  <option value="">Unassigned</option>
                  {(trainersQuery.data ?? []).map((trainer) => (
                    <option key={trainer.id} value={trainer.id}>{trainer.fullName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Date</label>
                <Input type="date" value={form.classDate} onChange={(e) => setForm((x) => ({ ...x, classDate: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Start</label>
                  <Input type="time" value={form.startTime.slice(0, 5)} onChange={(e) => setForm((x) => ({ ...x, startTime: `${e.target.value}:00` }))} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">End</label>
                  <Input type="time" value={form.endTime.slice(0, 5)} onChange={(e) => setForm((x) => ({ ...x, endTime: `${e.target.value}:00` }))} />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Capacity</label>
                <Input type="number" value={form.capacity} onChange={(e) => setForm((x) => ({ ...x, capacity: Number(e.target.value) }))} />
              </div>
              <Button className="w-full" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
                Save class
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="mb-3 font-display text-lg font-semibold">Book member into class</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <select className="input" value={bookClassId} onChange={(e) => setBookClassId(e.target.value)}>
                  <option value="">Select class</option>
                  {(classesQuery.data ?? []).map((item) => (
                    <option key={item.id} value={item.id}>{item.className} ({formatDate(item.classDate)})</option>
                  ))}
                </select>
                <select className="input" value={bookMemberId} onChange={(e) => setBookMemberId(e.target.value)}>
                  <option value="">Select member</option>
                  {(membersQuery.data?.items ?? []).map((member) => (
                    <option key={member.id} value={member.id}>{member.fullName}</option>
                  ))}
                </select>
                <Button onClick={() => bookMutation.mutate()} disabled={!bookClassId || !bookMemberId || bookMutation.isPending}>Book now</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="mb-3 font-display text-lg font-semibold">Class schedule</h2>
              <DataTable
                columns={[
                  { header: 'Class', key: 'className', render: (row: GymClass) => row.className },
                  { header: 'Date', key: 'classDate', render: (row: GymClass) => formatDate(row.classDate) },
                  { header: 'Time', key: 'time', render: (row: GymClass) => `${row.startTime.slice(0, 5)} - ${row.endTime.slice(0, 5)}` },
                  { header: 'Trainer', key: 'trainer', render: (row: GymClass) => row.trainerName ?? '-' },
                  { header: 'Occupancy', key: 'occupancy', render: (row: GymClass) => `${row.occupancy}/${row.capacity}` },
                  { header: 'Status', key: 'status', render: (row: GymClass) => <Badge label={row.isCancelled ? 'cancelled' : 'active'} /> },
                  {
                    header: 'Actions',
                    key: 'actions',
                    render: (row: GymClass) => (
                      <Button variant="ghost" onClick={() => cancelMutation.mutate(row.id)} disabled={row.isCancelled || cancelMutation.isPending}>
                        Cancel
                      </Button>
                    ),
                  },
                ]}
                data={classesQuery.data ?? []}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

