import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { authApi } from '../services/gym-api'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { toast } from 'sonner'

const schema = z.object({
  token: z.string().min(8),
  newPassword: z.string().min(8),
})

type FormValues = z.infer<typeof schema>

export function ResetPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues): Promise<void> => {
    try {
      await authApi.resetPassword(values.token, values.newPassword)
      toast.success('Password updated successfully')
      reset()
    } catch {
      toast.error('Invalid or expired token')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-900 via-brand-700 to-accent-600 p-4">
      <div className="card w-full max-w-md bg-white/95 p-8 backdrop-blur">
        <p className="font-display text-2xl font-bold">Reset password</p>
        <p className="mt-1 text-sm text-slate-500">Use the reset token generated from forgot password.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="mb-1 block text-sm font-medium">Reset token</label>
            <Input {...register('token')} />
            {errors.token ? <p className="mt-1 text-xs text-rose-600">{errors.token.message}</p> : null}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">New password</label>
            <Input type="password" {...register('newPassword')} />
            {errors.newPassword ? <p className="mt-1 text-xs text-rose-600">{errors.newPassword.message}</p> : null}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Updating...' : 'Reset Password'}
          </Button>
        </form>

        <div className="mt-4 text-sm">
          <Link to="/login" className="text-brand-700 hover:underline">
            Return to login
          </Link>
        </div>
      </div>
    </div>
  )
}

