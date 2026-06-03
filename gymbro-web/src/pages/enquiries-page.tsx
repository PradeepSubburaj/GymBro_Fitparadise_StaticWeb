import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, RefreshCw, Search } from 'lucide-react'
import { toast } from 'sonner'
import { enquiriesApi } from '../services/gym-api'
import type { Enquiry } from '../types/models'
import { PageHeader } from '../components/ui/page-header'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent } from '../components/ui/card'
import { DataTable } from '../components/ui/data-table'
import { Badge } from '../components/ui/badge'
import { Modal } from '../components/ui/modal'
import { formatDate } from '../lib/format'

const defaultForm = {
  fullName: '',
  phone: '',
  email: '',
  goal: '',
  preferredPlan: '',
  source: 'walk-in',
  status: 'new',
  followUpDate: '',
  remarks: '',
}

export function EnquiriesPage() {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [source, setSource] = useState('')
  const [form, setForm] = useState(defaultForm)

  const queryClient = useQueryClient()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['enquiries', search, status, source],
    queryFn: () => enquiriesApi.list({ page: 1, pageSize: 30, search, status: status || undefined, source: source || undefined }),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      enquiriesApi.create({
        ...form,
        followUpDate: form.followUpDate || undefined,
      }),
    onSuccess: () => {
      toast.success('Enquiry created')
      setOpen(false)
      setForm(defaultForm)
      queryClient.invalidateQueries({ queryKey: ['enquiries'] })
    },
    onError: () => toast.error('Failed to create enquiry'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => enquiriesApi.remove(id),
    onSuccess: () => {
      toast.success('Enquiry deleted')
      queryClient.invalidateQueries({ queryKey: ['enquiries'] })
    },
    onError: () => toast.error('Delete failed'),
  })

  const convertMutation = useMutation({
    mutationFn: (enquiry: Enquiry) =>
      enquiriesApi.convert(enquiry.id, {
        membershipNumber: `GBR-${Math.floor(Math.random() * 9000 + 1000)}`,
        joiningDate: new Date().toISOString(),
      }),
    onSuccess: () => {
      toast.success('Converted to member')
      queryClient.invalidateQueries({ queryKey: ['enquiries'] })
    },
    onError: () => toast.error('Conversion failed'),
  })

  const rows = data?.items ?? []

  const columns = useMemo(
    () => [
      {
        header: 'Name',
        key: 'name',
        render: (item: Enquiry) => (
          <div>
            <p className="font-semibold">{item.fullName}</p>
            <p className="text-xs text-slate-500">{item.phone}</p>
          </div>
        ),
      },
      { header: 'Status', key: 'status', render: (item: Enquiry) => <Badge label={item.status} /> },
      { header: 'Source', key: 'source', render: (item: Enquiry) => <Badge label={item.source} /> },
      { header: 'Follow-up', key: 'followUp', render: (item: Enquiry) => formatDate(item.followUpDate) },
      {
        header: 'Actions',
        key: 'actions',
        render: (item: Enquiry) => (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => convertMutation.mutate(item)} disabled={Boolean(item.convertedMemberId)}>
              Convert
            </Button>
            <Button variant="ghost" onClick={() => deleteMutation.mutate(item.id)}>
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [convertMutation, deleteMutation],
  )

  return (
    <div>
      <PageHeader
        title="Enquiries"
        subtitle="Capture leads and move them through your pipeline."
        actions={
          <>
            <Button variant="secondary" onClick={() => void refetch()}>
              <RefreshCw size={14} />
              Refresh
            </Button>
            <Button onClick={() => setOpen(true)}>
              <Plus size={14} />
              New enquiry
            </Button>
          </>
        }
      />

      <Card>
        <CardContent>
          <div className="mb-4 grid gap-3 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-400" />
                <Input className="pl-9" placeholder="Search by name, phone or email" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="new">new</option>
              <option value="contacted">contacted</option>
              <option value="visited">visited</option>
              <option value="interested">interested</option>
              <option value="joined">joined</option>
              <option value="lost">lost</option>
            </select>
            <select className="input" value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="">All sources</option>
              <option value="walk-in">walk-in</option>
              <option value="phone">phone</option>
              <option value="whatsapp">whatsapp</option>
              <option value="website">website</option>
              <option value="referral">referral</option>
              <option value="social">social</option>
            </select>
          </div>

          {isLoading ? (
            <p className="text-sm text-slate-500">Loading enquiries...</p>
          ) : (
            <DataTable columns={columns} data={rows} />
          )}
        </CardContent>
      </Card>

      <Modal title="Create Enquiry" open={open} onClose={() => setOpen(false)}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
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
            <label className="mb-1 block text-sm font-medium">Goal</label>
            <Input value={form.goal} onChange={(e) => setForm((x) => ({ ...x, goal: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Preferred plan</label>
            <Input value={form.preferredPlan} onChange={(e) => setForm((x) => ({ ...x, preferredPlan: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Source</label>
            <select className="input" value={form.source} onChange={(e) => setForm((x) => ({ ...x, source: e.target.value }))}>
              <option value="walk-in">walk-in</option>
              <option value="phone">phone</option>
              <option value="whatsapp">whatsapp</option>
              <option value="website">website</option>
              <option value="referral">referral</option>
              <option value="social">social</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm((x) => ({ ...x, status: e.target.value }))}>
              <option value="new">new</option>
              <option value="contacted">contacted</option>
              <option value="visited">visited</option>
              <option value="interested">interested</option>
              <option value="joined">joined</option>
              <option value="lost">lost</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Follow-up date</label>
            <Input type="date" value={form.followUpDate} onChange={(e) => setForm((x) => ({ ...x, followUpDate: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium">Remarks</label>
            <textarea
              className="input min-h-24 py-2"
              value={form.remarks}
              onChange={(e) => setForm((x) => ({ ...x, remarks: e.target.value }))}
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
            Save enquiry
          </Button>
        </div>
      </Modal>
    </div>
  )
}

