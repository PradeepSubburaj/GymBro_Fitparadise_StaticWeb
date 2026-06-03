import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { profileApi } from '../services/gym-api'
import { toApiClientError } from '../services/http'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'

export function ProfilePage() {
  const queryClient = useQueryClient()
  const profileQuery = useQuery({ queryKey: ['profile'], queryFn: profileApi.me })
  const [form, setForm] = useState({ fullName: '', phone: '' })

  useEffect(() => {
    if (!profileQuery.data) {
      return
    }

    setForm({
      fullName: profileQuery.data.fullName,
      phone: profileQuery.data.phone ?? '',
    })
  }, [profileQuery.data])

  const updateMutation = useMutation({
    mutationFn: () => profileApi.updateMe(form),
    onSuccess: () => {
      toast.success('Profile updated')
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
    onError: (error) => toast.error(toApiClientError(error).message),
  })

  const profile = profileQuery.data

  return (
    <div>
      <PageHeader title="Profile" subtitle="Manage your user profile and contact information." />

      <Card>
        <CardContent>
          {profileQuery.isLoading ? <p className="mb-4 text-sm text-slate-500">Loading profile...</p> : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Full name</label>
              <Input
                value={form.fullName}
                onChange={(e) => setForm((x) => ({ ...x, fullName: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Phone</label>
              <Input
                value={form.phone}
                onChange={(e) => setForm((x) => ({ ...x, phone: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Email</label>
              <Input value={profile?.email ?? ''} readOnly />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Role</label>
              <Input value={profile?.roleName ?? ''} readOnly />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">WhatsApp number</label>
              <Input value={profile?.isWhatsAppNumber ? 'Yes' : 'No'} readOnly />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">WhatsApp notifications</label>
              <Input value={profile?.enableWhatsAppNotifications ? 'Enabled' : 'Disabled'} readOnly />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Preferred notification channel</label>
              <Input value={profile?.preferredNotificationChannel ?? 'app'} readOnly />
            </div>
          </div>

          <div className="mt-6">
            <Button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Updating...' : 'Update profile'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

