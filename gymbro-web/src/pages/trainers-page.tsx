import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { trainersApi } from '../services/gym-api'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { DataTable } from '../components/ui/data-table'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import type { Trainer, TrainerPerformance } from '../types/models'

const trainerFormDefault = {
  fullName: '',
  email: '',
  phone: '',
  specialty: '',
  notes: '',
  isActive: true,
}

export function TrainersPage() {
  const [form, setForm] = useState(trainerFormDefault)
  const queryClient = useQueryClient()

  const listQuery = useQuery({ queryKey: ['trainers'], queryFn: trainersApi.list })
  const performanceQuery = useQuery({ queryKey: ['trainer-performance'], queryFn: trainersApi.performance })

  const createMutation = useMutation({
    mutationFn: () => trainersApi.create(form),
    onSuccess: () => {
      toast.success('Trainer created')
      setForm(trainerFormDefault)
      queryClient.invalidateQueries({ queryKey: ['trainers'] })
      queryClient.invalidateQueries({ queryKey: ['trainer-performance'] })
    },
    onError: () => toast.error('Could not create trainer'),
  })

  return (
    <div>
      <PageHeader title="Trainers" subtitle="Manage trainer profiles and monitor performance." />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Add trainer</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Full name</label>
                <Input value={form.fullName} onChange={(e) => setForm((x) => ({ ...x, fullName: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Email</label>
                <Input value={form.email} onChange={(e) => setForm((x) => ({ ...x, email: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Phone</label>
                <Input value={form.phone} onChange={(e) => setForm((x) => ({ ...x, phone: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Specialty</label>
                <Input value={form.specialty} onChange={(e) => setForm((x) => ({ ...x, specialty: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Notes</label>
                <textarea className="input min-h-20 py-2" value={form.notes} onChange={(e) => setForm((x) => ({ ...x, notes: e.target.value }))} />
              </div>
              <Button className="w-full" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
                Save trainer
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="mb-3 font-display text-lg font-semibold">Trainer profiles</h2>
              <DataTable
                columns={[
                  { header: 'Name', key: 'name', render: (row: Trainer) => row.fullName },
                  { header: 'Contact', key: 'contact', render: (row: Trainer) => row.phone ?? '-' },
                  { header: 'Specialty', key: 'specialty', render: (row: Trainer) => row.specialty ?? '-' },
                  { header: 'Assigned members', key: 'assigned', render: (row: Trainer) => row.assignedMembers },
                  { header: 'Status', key: 'status', render: (row: Trainer) => <Badge label={row.isActive ? 'active' : 'paused'} /> },
                ]}
                data={listQuery.data ?? []}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="mb-3 font-display text-lg font-semibold">Performance summary</h2>
              <DataTable
                columns={[
                  { header: 'Trainer', key: 'name', render: (row: TrainerPerformance) => row.trainerName },
                  { header: 'Assigned', key: 'assigned', render: (row: TrainerPerformance) => row.assignedMembers },
                  { header: 'Active members', key: 'active', render: (row: TrainerPerformance) => row.activeMembers },
                  { header: 'Monthly sessions', key: 'sessions', render: (row: TrainerPerformance) => row.monthlySessions },
                ]}
                data={performanceQuery.data ?? []}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

