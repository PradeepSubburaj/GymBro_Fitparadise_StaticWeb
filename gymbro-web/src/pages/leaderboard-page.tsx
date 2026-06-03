import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { achievementsApi, membersApi } from '../services/gym-api'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { DataTable } from '../components/ui/data-table'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { formatDate } from '../lib/format'
import type { Achievement, LeaderboardEntry } from '../types/models'

const achievementFormDefault = {
  memberId: '',
  category: 'custom',
  title: '',
  description: '',
  stars: 1,
  points: 10,
  dateEarned: new Date().toISOString().slice(0, 10),
}

export function LeaderboardPage() {
  const [periodType, setPeriodType] = useState('monthly')
  const [form, setForm] = useState(achievementFormDefault)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const leaderboardQuery = useQuery({
    queryKey: ['leaderboard', periodType],
    queryFn: () => achievementsApi.leaderboard({ periodType, top: 10 }),
  })

  const achievementsQuery = useQuery({ queryKey: ['achievements'], queryFn: () => achievementsApi.list({}) })
  const membersQuery = useQuery({ queryKey: ['members-for-achievements'], queryFn: () => membersApi.list({ page: 1, pageSize: 200 }) })

  const createMutation = useMutation({
    mutationFn: async () => {
      const id = await achievementsApi.create({
        memberId: Number(form.memberId),
        category: form.category,
        title: form.title,
        description: form.description || undefined,
        stars: Number(form.stars),
        points: Number(form.points),
        dateEarned: form.dateEarned,
      })

      if (file) {
        await achievementsApi.uploadPhoto(id, file)
      }

      return id
    },
    onSuccess: () => {
      toast.success('Achievement added')
      setForm(achievementFormDefault)
      setFile(null)
      setPreview(null)
      queryClient.invalidateQueries({ queryKey: ['achievements'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: () => toast.error('Could not add achievement'),
  })

  const leaderboardColumns = useMemo(
    () => [
      { header: 'Rank', key: 'rank', render: (row: LeaderboardEntry) => `#${row.rankNo}` },
      { header: 'Member', key: 'member', render: (row: LeaderboardEntry) => row.memberName },
      { header: 'Membership #', key: 'membership', render: (row: LeaderboardEntry) => row.membershipNumber },
      { header: 'Points', key: 'points', render: (row: LeaderboardEntry) => row.totalPoints },
      { header: 'Stars', key: 'stars', render: (row: LeaderboardEntry) => `${row.stars}★` },
      { header: 'Badge', key: 'badge', render: (row: LeaderboardEntry) => <Badge label={row.badge} /> },
    ],
    [],
  )

  const achievementColumns = useMemo(
    () => [
      { header: 'Date', key: 'date', render: (row: Achievement) => formatDate(row.dateEarned) },
      { header: 'Member', key: 'member', render: (row: Achievement) => row.memberName },
      { header: 'Title', key: 'title', render: (row: Achievement) => row.title },
      { header: 'Category', key: 'category', render: (row: Achievement) => <Badge label={row.category} /> },
      { header: 'Stars', key: 'stars', render: (row: Achievement) => `${row.stars}★` },
      { header: 'Points', key: 'points', render: (row: Achievement) => row.points },
    ],
    [],
  )

  return (
    <div>
      <PageHeader title="Leaderboard & Achievements" subtitle="Reward consistency, transformation, and challenge wins." />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardContent>
            <h2 className="font-display text-lg font-semibold">Add achievement</h2>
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
                <label className="mb-1 block text-sm font-medium">Category</label>
                <select className="input" value={form.category} onChange={(e) => setForm((x) => ({ ...x, category: e.target.value }))}>
                  <option value="attendance">attendance</option>
                  <option value="transformation">transformation</option>
                  <option value="weight loss">weight loss</option>
                  <option value="strength">strength</option>
                  <option value="challenge winner">challenge winner</option>
                  <option value="consistency">consistency</option>
                  <option value="referral">referral</option>
                  <option value="custom">custom</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Title</label>
                <Input value={form.title} onChange={(e) => setForm((x) => ({ ...x, title: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Description</label>
                <textarea className="input min-h-20 py-2" value={form.description} onChange={(e) => setForm((x) => ({ ...x, description: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Stars</label>
                  <Input type="number" value={form.stars} onChange={(e) => setForm((x) => ({ ...x, stars: Number(e.target.value) }))} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Points</label>
                  <Input type="number" value={form.points} onChange={(e) => setForm((x) => ({ ...x, points: Number(e.target.value) }))} />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Date earned</label>
                <Input type="date" value={form.dateEarned} onChange={(e) => setForm((x) => ({ ...x, dateEarned: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Achievement photo</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const next = e.target.files?.[0] ?? null
                    setFile(next)
                    setPreview(next ? URL.createObjectURL(next) : null)
                  }}
                />
                {preview ? <img src={preview} alt="Preview" className="mt-2 h-28 w-full rounded-lg object-cover" /> : null}
              </div>

              <Button className="w-full" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
                Save achievement
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardContent>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Leaderboard</h2>
                <select className="input w-40" value={periodType} onChange={(e) => setPeriodType(e.target.value)}>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <DataTable columns={leaderboardColumns} data={leaderboardQuery.data ?? []} />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="mb-3 font-display text-lg font-semibold">Achievement feed</h2>
              <DataTable columns={achievementColumns} data={achievementsQuery.data ?? []} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

