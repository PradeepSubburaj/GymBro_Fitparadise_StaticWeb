import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { membersApi, paymentsApi } from '../services/gym-api'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { DataTable } from '../components/ui/data-table'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { formatCurrency, formatDate } from '../lib/format'
import type { Payment, PendingDue } from '../types/models'

const defaultForm = {
  memberId: '',
  amount: '',
  paymentDate: new Date().toISOString().slice(0, 10),
  paymentMode: 'cash',
  referenceNumber: '',
  status: 'completed',
  notes: '',
  isRefund: false,
}

export function PaymentsPage() {
  const [form, setForm] = useState(defaultForm)
  const queryClient = useQueryClient()

  const paymentsQuery = useQuery({ queryKey: ['payments'], queryFn: () => paymentsApi.list({}) })
  const duesQuery = useQuery({ queryKey: ['pending-dues'], queryFn: paymentsApi.dues })
  const membersQuery = useQuery({ queryKey: ['members-for-payments'], queryFn: () => membersApi.list({ page: 1, pageSize: 200 }) })

  const createMutation = useMutation({
    mutationFn: () =>
      paymentsApi.create({
        memberId: Number(form.memberId),
        amount: Number(form.amount),
        paymentDate: form.paymentDate,
        paymentMode: form.paymentMode,
        referenceNumber: form.referenceNumber || undefined,
        status: form.status,
        notes: form.notes || undefined,
        isRefund: form.isRefund,
      }),
    onSuccess: () => {
      toast.success('Payment recorded')
      setForm(defaultForm)
      queryClient.invalidateQueries({ queryKey: ['payments'] })
      queryClient.invalidateQueries({ queryKey: ['pending-dues'] })
      queryClient.invalidateQueries({ queryKey: ['attendance-summary'] })
    },
    onError: () => toast.error('Unable to save payment'),
  })

  return (
    <div>
      <PageHeader title="Payments" subtitle="Track collections, partial payments, and due balances." />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Record payment</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Member</label>
                <select className="input" value={form.memberId} onChange={(e) => setForm((x) => ({ ...x, memberId: e.target.value }))}>
                  <option value="">Select member</option>
                  {(membersQuery.data?.items ?? []).map((member) => (
                    <option key={member.id} value={member.id}>{member.fullName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Amount</label>
                <Input type="number" value={form.amount} onChange={(e) => setForm((x) => ({ ...x, amount: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Date</label>
                <Input type="date" value={form.paymentDate} onChange={(e) => setForm((x) => ({ ...x, paymentDate: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Mode</label>
                <select className="input" value={form.paymentMode} onChange={(e) => setForm((x) => ({ ...x, paymentMode: e.target.value }))}>
                  <option value="cash">cash</option>
                  <option value="upi">upi</option>
                  <option value="card">card</option>
                  <option value="bank">bank</option>
                  <option value="other">other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Reference no.</label>
                <Input value={form.referenceNumber} onChange={(e) => setForm((x) => ({ ...x, referenceNumber: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm((x) => ({ ...x, status: e.target.value }))}>
                  <option value="completed">completed</option>
                  <option value="pending">pending</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isRefund} onChange={(e) => setForm((x) => ({ ...x, isRefund: e.target.checked }))} />
                Mark as refund
              </label>
              <Button className="w-full" onClick={() => createMutation.mutate()} disabled={createMutation.isPending || !form.memberId || !form.amount}>
                Save payment
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="mb-3 font-display text-lg font-semibold">Payment history</h2>
              <DataTable
                columns={[
                  { header: 'Member', key: 'memberName', render: (row: Payment) => row.memberName },
                  { header: 'Date', key: 'paymentDate', render: (row: Payment) => formatDate(row.paymentDate) },
                  { header: 'Amount', key: 'amount', render: (row: Payment) => formatCurrency(row.amount) },
                  { header: 'Mode', key: 'paymentMode', render: (row: Payment) => row.paymentMode },
                  { header: 'Status', key: 'status', render: (row: Payment) => <Badge label={row.status} /> },
                ]}
                data={paymentsQuery.data ?? []}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="mb-3 font-display text-lg font-semibold">Pending dues</h2>
              <DataTable
                columns={[
                  { header: 'Member', key: 'memberName', render: (row: PendingDue) => row.memberName },
                  { header: 'Plan amount', key: 'amount', render: (row: PendingDue) => formatCurrency(row.amount) },
                  { header: 'Paid', key: 'paid', render: (row: PendingDue) => formatCurrency(row.paidAmount) },
                  { header: 'Due', key: 'due', render: (row: PendingDue) => formatCurrency(row.dueAmount) },
                  { header: 'Expiry', key: 'endDate', render: (row: PendingDue) => formatDate(row.endDate) },
                ]}
                data={duesQuery.data ?? []}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

