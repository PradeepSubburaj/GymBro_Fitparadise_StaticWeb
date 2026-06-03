import { cn } from '../../lib/cn'

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...rest } = props
  return <input className={cn('input', className)} {...rest} />
}

