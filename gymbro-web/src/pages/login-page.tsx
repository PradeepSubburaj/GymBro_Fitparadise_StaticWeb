import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/auth-context'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { toApiClientError } from '../services/http'
import { toast } from 'sonner'

const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .email('Invalid email format.'),
  password: z
    .string()
    .min(1, 'Password is required.'),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [serverMessage, setServerMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues): Promise<void> => {
    setServerMessage(null)
    clearErrors()

    try {
      await login(values)
      toast.success('Welcome back')
      navigate(location.state?.from ?? '/dashboard', { replace: true })
    } catch (error) {
      const apiError = toApiClientError(error)
      const hasFieldErrors = Boolean(apiError.fieldErrors.email || apiError.fieldErrors.password)

      if (apiError.fieldErrors.email) {
        setError('email', { type: 'server', message: apiError.fieldErrors.email })
      }

      if (apiError.fieldErrors.password) {
        setError('password', { type: 'server', message: apiError.fieldErrors.password })
      }

      const message = apiError.fieldErrors.general || (!hasFieldErrors ? apiError.message : null)
      if (message) {
        setServerMessage(message)
        toast.error(message)
      }
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-900 via-brand-700 to-accent-600 p-4">
      <div className="card w-full max-w-md bg-white/95 p-8 backdrop-blur">
        <p className="font-display text-2xl font-bold">GymBro Login</p>
        <p className="mt-1 text-sm text-slate-500">Sign in as admin, staff, trainer, or member.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {serverMessage ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{serverMessage}</p> : null}

          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <Input placeholder="admin@gymbro.local" {...register('email')} />
            {errors.email ? <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p> : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className="pr-12"
                {...register('password')}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-slate-500 hover:text-slate-800"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password ? <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p> : null}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <Link to="/forgot-password" className="text-brand-700 hover:underline">
            Forgot password?
          </Link>
          <Link to="/register" className="text-brand-700 hover:underline">
            Create account
          </Link>
        </div>
      </div>
    </div>
  )
}

