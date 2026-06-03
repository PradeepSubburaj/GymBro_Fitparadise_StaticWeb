import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import { membersApi } from '../services/gym-api'
import type { Member } from '../types/models'
import { PageHeader } from '../components/ui/page-header'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent } from '../components/ui/card'
import { DataTable } from '../components/ui/data-table'
import { Badge } from '../components/ui/badge'
import { Modal } from '../components/ui/modal'
import { formatDate } from '../lib/format'

const baseForm = {
  membershipNumber: '',
  fullName: '',
  phone: '',
  email: '',
  joiningDate: new Date().toISOString().slice(0, 10),
  expiryDate: '',
  membershipStatus: 'active',
}

export function MembersPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(baseForm)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['members', search, status],
    queryFn: () => membersApi.list({ page: 1, pageSize: 50, search, membershipStatus: status || undefined }),
  })

  const createMutation = useMutation({
    mutationFn: () => membersApi.create({ ...form, expiryDate: form.expiryDate || undefined }),
    onSuccess: () => {
      toast.success('Member added')
      setOpen(false)
      setForm(baseForm)
      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
    onError: () => toast.error('Unable to add member'),
  })

  const columns = useMemo(
    () => [
      {
        header: 'Member',
        key: 'member',
        render: (item: Member) => (
          <div>
            <Link to={`/members/${item.id}`} className="font-semibold text-brand-700 hover:underline">
              {item.fullName}
            </Link>
            <p className="text-xs text-slate-500">{item.membershipNumber}</p>
          </div>
        ),
      },
      { header: 'Phone', key: 'phone', render: (item: Member) => item.phone },
      { header: 'Trainer', key: 'trainer', render: (item: Member) => item.assignedTrainerName ?? '-' },
      { header: 'Status', key: 'status', render: (item: Member) => <Badge label={item.membershipStatus} /> },
      { header: 'Joining', key: 'joiningDate', render: (item: Member) => formatDate(item.joiningDate) },
      { header: 'Expiry', key: 'expiryDate', render: (item: Member) => formatDate(item.expiryDate) },
    ],
    [],
  )

  return (
    <div>
      <PageHeader
        title="Members"
        subtitle="Manage member profiles, status, and details."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={14} /> Add member
          </Button>
        }
      />

      <Card>
        <CardContent>
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-400" />
                <Input className="pl-9" placeholder="Search by name, phone, membership no" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="active">active</option>
              <option value="expired">expired</option>
              <option value="paused">paused</option>
            </select>
          </div>

          {isLoading ? <p className="text-sm text-slate-500">Loading members...</p> : <DataTable columns={columns} data={data?.items ?? []} />}
        </CardContent>
      </Card>

      <Modal title="Add Member" open={open} onClose={() => setOpen(false)}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Membership no</label>
            <Input value={form.membershipNumber} onChange={(e) => setForm((x) => ({ ...x, membershipNumber: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Full name</label>
            <Input value={form.fullName} onChange={(e) => setForm((x) => ({ ...x, fullName: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Phone</label>
            <Input value={form.phone} onChange={(e) => setForm((x) => ({ ...x, phone: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <Input value={form.email} onChange={(e) => setForm((x) => ({ ...x, email: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Joining date</label>
            <Input type="date" value={form.joiningDate} onChange={(e) => setForm((x) => ({ ...x, joiningDate: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Expiry date</label>
            <Input type="date" value={form.expiryDate} onChange={(e) => setForm((x) => ({ ...x, expiryDate: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium">Status</label>
            <select className="input" value={form.membershipStatus} onChange={(e) => setForm((x) => ({ ...x, membershipStatus: e.target.value }))}>
              <option value="active">active</option>
              <option value="expired">expired</option>
              <option value="paused">paused</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
            Save
          </Button>
        </div>
      </Modal>
    </div>
  )
}

