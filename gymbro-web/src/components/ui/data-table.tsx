import { cn } from '../../lib/cn'

interface Column<T> {
  header: string
  key: string
  render: (item: T) => React.ReactNode
  className?: string
}

export function DataTable<T>({
  columns,
  data,
  className,
}: {
  columns: Column<T>[]
  data: T[]
  className?: string
}) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {columns.map((column) => (
              <th key={column.key} className={cn('px-4 py-3 font-semibold', column.className)}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index} className="border-b border-border/60">
              {columns.map((column) => (
                <td key={`${index}-${column.key}`} className={cn('px-4 py-3', column.className)}>
                  {column.render(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

