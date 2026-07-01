import { type ReactNode } from 'react'

interface PaginationProps {
  page: number
  total: number
  pageSize: number
  onChange: (p: number) => void
  alwaysShow?: boolean
}

export default function Pagination({ page, total, pageSize, onChange, alwaysShow = false }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (!alwaysShow && totalPages <= 1) return null

  const pages: (number | '…')[] = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  const btn = (key: string, label: ReactNode, target: number, disabled: boolean, active = false) => (
    <button
      key={key}
      onClick={() => !disabled && onChange(target)}
      disabled={disabled}
      className={[
        'min-w-[34px] h-[34px] flex items-center justify-center border px-[6px] transition-all duration-150',
        active
          ? 'border-ink bg-ink text-washi text-xs font-semibold cursor-pointer'
          : disabled
          ? 'border-shizen-border bg-transparent text-shizen-border text-xs cursor-default'
          : 'border-shizen-border bg-transparent text-ink-muted text-xs cursor-pointer hover:border-ink hover:text-ink',
      ].join(' ')}
    >
      {label}
    </button>
  )

  return (
    <div className="flex items-center justify-center gap-1 mt-12">
      {btn('prev', <i className="ti ti-chevron-left text-sm" />, page - 1, page === 1)}
      {pages.map((p, i) =>
        p === '…'
          ? <span key={`ellipsis-${i}`} className="w-[34px] text-center text-xs text-ink-muted">…</span>
          : btn(String(p), p, p as number, false, p === page)
      )}
      {btn('next', <i className="ti ti-chevron-right text-sm" />, page + 1, page === totalPages)}
    </div>
  )
}
