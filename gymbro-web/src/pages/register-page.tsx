import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/auth-context'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { toApiClientError } from '../services/http'
import { toast } from 'sonner'

const schema = z
  .object({
    firstName: z.string().trim().min(1, 'First Name is required.'),
    lastName: z.string().trim().optional(),
    email: z
      .string()
      .trim()
      .min(1, 'Email is required.')
      .email('Invalid email format.'),
    mobileNumber: z
      .string()
      .trim()
      .min(1, 'Mobile Number is required.')
      .regex(/^\d{10}$/, 'Mobile Number must be 10 digits.'),
    isWhatsAppNumber: z.boolean(),
    password: z
      .string()
      .min(8, 'Password must contain at least 8 characters.'),
    confirmPassword: z
      .string()
      .min(1, 'Confirm Password is required.'),
    roleName: z.enum(['Admin', 'Staff', 'Trainer', 'Member']),
  })
  .superRefine((values, context) => {
    if (values.password !== values.confirmPassword) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match.',
        path: ['confirmPassword'],
      })
    }
  })

type FormValues = z.infer<typeof schema>

export function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      roleName: 'Member',
      isWhatsAppNumber: false,
    },
  })

  const onSubmit = async (values: FormValues): Promise<void> => {
    clearErrors()

    try {
      await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        mobileNumber: values.mobileNumber,
        isWhatsAppNumber: values.isWhatsAppNumber,
        enableWhatsAppNotifications: values.isWhatsAppNumber,
        password: values.password,
        confirmPassword: values.confirmPassword,
        roleName: values.roleName,
      })

      toast.success('Account created')
      navigate('/dashboard')
    } catch (error) {
      const apiError = toApiClientError(error)
      let hasFieldErrors = false

      for (const [field, message] of Object.entries(apiError.fieldErrors)) {
        if (field in values) {
          setError(field as keyof FormValues, { type: 'server', message })
          hasFieldErrors = true
        }
      }

      if (!hasFieldErrors || apiError.fieldErrors.general) {
        toast.error(apiError.fieldErrors.general ?? apiError.message)
      }
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-900 via-brand-700 to-accent-600 p-4">
      <div className="card w-full max-w-xl bg-white/95 p-8 backdrop-blur">
        <p className="font-display text-2xl font-bold">Create user account</p>
        <p className="mt-1 text-sm text-slate-500">Use this for staff onboarding and member portal access.</p>

        <form className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="mb-1 block text-sm font-medium">First Name</label>
            <Input {...register('firstName')} />
            {errors.firstName ? <p className="mt-1 text-xs text-rose-600">{errors.firstName.message}</p> : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Last Name</label>
            <Input {...register('lastName')} />
            {errors.lastName ? <p className="mt-1 text-xs text-rose-600">{errors.lastName.message}</p> : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <Input {...register('email')} />
            {errors.email ? <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p> : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Mobile Number</label>
            <Input inputMode="numeric" maxLength={10} {...register('mobileNumber')} />
            {errors.mobileNumber ? <p className="mt-1 text-xs text-rose-600">{errors.mobileNumber.message}</p> : null}
            <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" {...register('isWhatsAppNumber')} />
              This is my WhatsApp number
            </label>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <Input type="password" {...register('password')} />
            {errors.password ? <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p> : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Confirm Password</label>
            <Input type="password" {...register('confirmPassword')} />
            {errors.confirmPassword ? <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword.message}</p> : null}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium">Role</label>
            <select className="input" {...register('roleName')}>
              <option value="Admin">Admin</option>
              <option value="Staff">Staff</option>
              <option value="Trainer">Trainer</option>
              <option value="Member">Member</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Creating...' : 'Register'}
            </Button>
          </div>
        </form>

        <div className="mt-4 text-sm">
          <Link to="/login" className="text-brand-700 hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  )
}

