import { cn } from '../../lib/cn'

const badgeMap: Record<string, string> = {
  champion: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200',
  gold: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200',
  silver: 'bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-200',
  bronze: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200',
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200',
  paused: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200',
  expired: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200',
}

export function Badge({ label }: { label: string }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize',
        badgeMap[label.toLowerCase()] ?? 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200',
      )}
    >
      {label}
    </span>
  )
}

