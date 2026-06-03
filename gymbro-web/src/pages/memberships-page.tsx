import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { membershipsApi, membersApi } from '../services/gym-api'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { DataTable } from '../components/ui/data-table'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { formatCurrency, formatDate } from '../lib/format'
import type { Membership, MembershipPlan } from '../types/models'

const planFormDefault = {
  planName: '',
  durationDays: 30,
  price: 1500,
  benefits: '',
  freezeDays: 0,
  renewalGraceDays: 0,
  isActive: true,
}

export function MembershipsPage() {
  const [tab, setTab] = useState<'plans' | 'memberships'>('plans')
  const [planForm, setPlanForm] = useState(planFormDefault)
  const [assignForm, setAssignForm] = useState({ memberId: '', planId: '', startDate: new Date().toISOString().slice(0, 10), amountOverride: '' })

  const queryClient = useQueryClient()
  const plansQuery = useQuery({ queryKey: ['plans'], queryFn: membershipsApi.plans })
  const membershipsQuery = useQuery({ queryKey: ['memberships'], queryFn: membershipsApi.memberships })
  const membersQuery = useQuery({ queryKey: ['members-for-membership'], queryFn: () => membersApi.list({ page: 1, pageSize: 200 }) })

  const createPlanMutation = useMutation({
    mutationFn: () => membershipsApi.createPlan(planForm),
    onSuccess: () => {
      toast.success('Plan created')
      setPlanForm(planFormDefault)
      queryClient.invalidateQueries({ queryKey: ['plans'] })
    },
    onError: () => toast.error('Unable to create plan'),
  })

  const assignMutation = useMutation({
    mutationFn: () =>
      membershipsApi.assign({
        memberId: Number(assignForm.memberId),
        planId: Number(assignForm.planId),
        startDate: assignForm.startDate,
        amountOverride: assignForm.amountOverride ? Number(assignForm.amountOverride) : undefined,
      }),
    onSuccess: () => {
      toast.success('Membership assigned')
      setAssignForm({ memberId: '', planId: '', startDate: new Date().toISOString().slice(0, 10), amountOverride: '' })
      queryClient.invalidateQueries({ queryKey: ['memberships'] })
      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
    onError: () => toast.error('Could not assign membership'),
  })

  return (
    <div>
      <PageHeader title="Memberships & Plans" subtitle="Create plans, assign to members, renew and freeze." />

      <div className="mb-4 flex gap-2">
        <Button variant={tab === 'plans' ? 'primary' : 'secondary'} onClick={() => setTab('plans')}>Plans</Button>
        <Button variant={tab === 'memberships' ? 'primary' : 'secondary'} onClick={() => setTab('memberships')}>Assigned memberships</Button>
      </div>

      {tab === 'plans' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardContent>
              <h2 className="font-display text-lg font-semibold">Create plan</h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">Plan name</label>
                  <Input value={planForm.planName} onChange={(e) => setPlanForm((x) => ({ ...x, planName: e.target.value }))} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Duration (days)</label>
                  <Input type="number" value={planForm.durationDays} onChange={(e) => setPlanForm((x) => ({ ...x, durationDays: Number(e.target.value) }))} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Price</label>
                  <Input type="number" value={planForm.price} onChange={(e) => setPlanForm((x) => ({ ...x, price: Number(e.target.value) }))} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Benefits</label>
                  <textarea className="input min-h-20 py-2" value={planForm.benefits} onChange={(e) => setPlanForm((x) => ({ ...x, benefits: e.target.value }))} />
                </div>
                <Button className="w-full" onClick={() => createPlanMutation.mutate()} disabled={createPlanMutation.isPending}>
                  Save plan
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardContent>
              <h2 className="mb-3 font-display text-lg font-semibold">Available plans</h2>
              <DataTable
                columns={[
                  { header: 'Plan', key: 'planName', render: (row: MembershipPlan) => row.planName },
                  { header: 'Duration', key: 'duration', render: (row: MembershipPlan) => `${row.durationDays} days` },
                  { header: 'Price', key: 'price', render: (row: MembershipPlan) => formatCurrency(row.price) },
                  { header: 'Freeze', key: 'freeze', render: (row: MembershipPlan) => `${row.freezeDays} days` },
                  { header: 'Status', key: 'status', render: (row: MembershipPlan) => <Badge label={row.isActive ? 'active' : 'paused'} /> },
                ]}
                data={plansQuery.data ?? []}
              />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardContent>
              <h2 className="font-display text-lg font-semibold">Assign plan</h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">Member</label>
                  <select className="input" value={assignForm.memberId} onChange={(e) => setAssignForm((x) => ({ ...x, memberId: e.target.value }))}>
                    <option value="">Select member</option>
                    {(membersQuery.data?.items ?? []).map((member) => (
                      <option key={member.id} value={member.id}>{member.fullName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Plan</label>
                  <select className="input" value={assignForm.planId} onChange={(e) => setAssignForm((x) => ({ ...x, planId: e.target.value }))}>
                    <option value="">Select plan</option>
                    {(plansQuery.data ?? []).map((plan) => (
                      <option key={plan.id} value={plan.id}>{plan.planName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Start date</label>
                  <Input type="date" value={assignForm.startDate} onChange={(e) => setAssignForm((x) => ({ ...x, startDate: e.target.value }))} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Amount override (optional)</label>
                  <Input type="number" value={assignForm.amountOverride} onChange={(e) => setAssignForm((x) => ({ ...x, amountOverride: e.target.value }))} />
                </div>
                <Button className="w-full" onClick={() => assignMutation.mutate()} disabled={assignMutation.isPending || !assignForm.memberId || !assignForm.planId}>
                  Assign membership
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardContent>
              <h2 className="mb-3 font-display text-lg font-semibold">Membership history</h2>
              <DataTable
                columns={[
                  { header: 'Member', key: 'memberName', render: (row: Membership) => row.memberName },
                  { header: 'Plan', key: 'planName', render: (row: Membership) => row.planName },
                  { header: 'Start', key: 'startDate', render: (row: Membership) => formatDate(row.startDate) },
                  { header: 'End', key: 'endDate', render: (row: Membership) => formatDate(row.endDate) },
                  { header: 'Amount', key: 'amount', render: (row: Membership) => formatCurrency(row.amount) },
                  { header: 'Due', key: 'due', render: (row: Membership) => formatCurrency(row.dueAmount) },
                  { header: 'Status', key: 'status', render: (row: Membership) => <Badge label={row.status} /> },
                ]}
                data={membershipsQuery.data ?? []}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

