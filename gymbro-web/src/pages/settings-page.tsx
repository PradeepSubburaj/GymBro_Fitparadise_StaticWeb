import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { profileApi } from '../services/gym-api'
import { toApiClientError } from '../services/http'
import { useTheme, type ThemeMode } from '../hooks/use-theme'
import { PageHeader } from '../components/ui/page-header'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'

export function SettingsPage() {
  const queryClient = useQueryClient()
  const { theme, setTheme } = useTheme()
  const settingsQuery = useQuery({ queryKey: ['settings'], queryFn: profileApi.settings })

  type NotificationChannel = 'app' | 'email' | 'sms' | 'whatsapp'

  const [local, setLocal] = useState({
    enableRenewalNotifications: true,
    enableAttendanceAlerts: true,
    enableWhatsAppNotifications: false,
    isWhatsAppNumber: false,
    preferredNotificationChannel: 'app' as NotificationChannel,
  })

  useEffect(() => {
    if (!settingsQuery.data) {
      return
    }

    setLocal({
      enableRenewalNotifications: settingsQuery.data.enableRenewalNotifications,
      enableAttendanceAlerts: settingsQuery.data.enableAttendanceAlerts,
      enableWhatsAppNotifications: settingsQuery.data.enableWhatsAppNotifications,
      isWhatsAppNumber: settingsQuery.data.isWhatsAppNumber,
      preferredNotificationChannel: settingsQuery.data.preferredNotificationChannel,
    })
  }, [settingsQuery.data])

  const saveMutation = useMutation({
    mutationFn: () =>
      profileApi.saveSettings({
        enableRenewalNotifications: local.enableRenewalNotifications,
        enableAttendanceAlerts: local.enableAttendanceAlerts,
        enableWhatsAppNotifications: local.enableWhatsAppNotifications,
        isWhatsAppNumber: local.isWhatsAppNumber,
        preferredNotificationChannel: local.preferredNotificationChannel,
        theme,
      }),
    onSuccess: () => {
      toast.success('Settings saved')
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
    onError: (error) => {
      toast.error(toApiClientError(error).message)
    },
  })

  return (
    <div>
      <PageHeader title="Settings" subtitle="Notification preferences, theme mode, and basic app controls." />

      <Card>
        <CardContent>
          {settingsQuery.isLoading ? <p className="text-sm text-slate-500">Loading settings...</p> : null}

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={local.enableRenewalNotifications}
                onChange={(e) => {
                  setLocal((x) => ({ ...x, enableRenewalNotifications: e.target.checked }))
                }}
              />
              Enable renewal notifications
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={local.enableAttendanceAlerts}
                onChange={(e) => {
                  setLocal((x) => ({ ...x, enableAttendanceAlerts: e.target.checked }))
                }}
              />
              Enable attendance alerts
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={local.isWhatsAppNumber}
                onChange={(e) => {
                  setLocal((x) => ({ ...x, isWhatsAppNumber: e.target.checked }))
                }}
              />
              This is my WhatsApp number
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={local.enableWhatsAppNotifications}
                onChange={(e) => {
                  setLocal((x) => ({ ...x, enableWhatsAppNotifications: e.target.checked }))
                }}
              />
              Enable WhatsApp notifications
            </label>

            <div>
              <label className="mb-1 block text-sm font-medium">Notification preference</label>
              <select
                className="input max-w-52"
                value={local.preferredNotificationChannel}
                onChange={(e) => {
                  setLocal((x) => ({
                    ...x,
                    preferredNotificationChannel: e.target.value as NotificationChannel,
                  }))
                }}
              >
                <option value="app">app</option>
                <option value="email">email</option>
                <option value="sms">sms</option>
                <option value="whatsapp">whatsapp</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Theme</label>
              <select className="input max-w-44" value={theme} onChange={(e) => setTheme(e.target.value as ThemeMode)}>
                <option value="system">system</option>
                <option value="light">light</option>
                <option value="dark">dark</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving...' : 'Save settings'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

