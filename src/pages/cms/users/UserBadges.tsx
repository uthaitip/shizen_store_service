export function Avatar({
  initials,
  isAdmin,
  large,
}: {
  initials: string
  isAdmin: boolean
  large?: boolean
}) {
  return (
    <div
      className={[
        'rounded-full flex items-center justify-center font-semibold flex-shrink-0 tracking-wide',
        large ? 'w-12 h-12 text-sm' : 'w-8 h-8 text-xs',
        isAdmin ? 'bg-primary text-white' : 'bg-ink text-washi',
      ].join(' ')}
    >
      {initials}
    </div>
  )
}

export function RoleBadge({ name }: { name: string }) {
  const isAdmin = name === 'Admin'
  return (
    <span
      className={[
        'text-xs tracking-widest uppercase px-2 py-0.5',
        isAdmin ? 'bg-ink text-primary font-semibold' : 'bg-shizen-border text-ink-muted',
      ].join(' ')}
    >
      {name}
    </span>
  )
}

export function StatusBadge({ status }: { status: 'active' | 'banned' }) {
  const ok = status === 'active'
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${ok ? 'text-green-800' : 'text-red-800'}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ok ? 'bg-green-500' : 'bg-red-500'}`} />
      {ok ? 'ใช้งาน' : 'ถูกระงับ'}
    </span>
  )
}

export function SortIcon({
  col,
  sortBy,
  sortDir,
}: {
  col: string
  sortBy: string
  sortDir: 'asc' | 'desc'
}) {
  if (sortBy !== col)
    return <i className="ti ti-selector text-xs text-shizen-border ml-0.5" />
  return (
    <i className={`ti ti-chevron-${sortDir === 'asc' ? 'up' : 'down'} text-xs text-ink ml-0.5`} />
  )
}
