import { format } from 'date-fns'

export function formatDate(value?: string | Date | null): string {
  if (!value) return '-'
  try {
    return format(new Date(value), 'dd MMM yyyy')
  } catch {
    return '-'
  }
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return '-'
  try {
    return format(new Date(value), 'dd MMM yyyy, hh:mm a')
  } catch {
    return '-'
  }
}

export function formatCurrency(value?: number | null): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    value ?? 0,
  )
}
