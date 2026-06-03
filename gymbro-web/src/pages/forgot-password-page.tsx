import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { authApi } from '../services/gym-api'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { toast } from 'sonner'

const schema = z.object({
  email: z.string().email(),
})

type FormValues = z.infer<typeof schema>

export function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async ({ email }: FormValues): Promise<void> => {
    try {
      await authApi.forgotPassword(email)
      toast.success('Reset token created. Check notifications in backend sample data.')
    } catch {
      toast.error('Could not process request')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-900 via-brand-700 to-accent-600 p-4">
      <div className="card w-full max-w-md bg-white/95 p-8 backdrop-blur">
        <p className="font-display text-2xl font-bold">Forgot password</p>
        <p className="mt-1 text-sm text-slate-500">Enter your email to generate a reset token.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <Input {...register('email')} />
            {errors.email ? <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p> : null}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Generate Reset Token'}
          </Button>
        </form>

        <div className="mt-4 text-sm">
          <Link to="/reset-password" className="text-brand-700 hover:underline">
            Go to reset password page
          </Link>
        </div>
      </div>
    </div>
  )
}

