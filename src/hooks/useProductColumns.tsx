import { type CmsProduct } from '../lib/api'
import { type Column } from '../components/base/DataTable'

function primaryImage(p: CmsProduct) {
  return p.images?.find(img => img.isPrimary)?.url ?? p.images?.[0]?.url ?? ''
}

function ActionButton({ icon, onClick, hoverClass }: {
  icon: string
  onClick: () => void
  hoverClass: string
}) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-[10px] py-[5px] bg-transparent border border-shizen-border text-ink-muted cursor-pointer transition-colors ${hoverClass}`}
      style={{ borderWidth: '0.5px' }}
    >
      <i className={`ti ${icon} text-xs`} />
    </button>
  )
}

export interface ColumnActions {
  onEdit: (p: CmsProduct) => void
  onStock: (p: CmsProduct) => void
  onDelete: (p: CmsProduct) => void
  onToggleFeatured: (p: CmsProduct) => void
}

export function useProductColumns(actions: ColumnActions): Column<CmsProduct>[] {
  const { onEdit, onStock, onDelete, onToggleFeatured } = actions

  return [
    {
      key: 'product',
      label: 'สินค้า',
      render: (p) => {
        const imgUrl = primaryImage(p)
        return (
          <div className="flex items-center gap-2.5">
            {imgUrl ? (
              <img
                src={imgUrl}
                alt={p.name}
                className="w-10 h-10 object-cover shrink-0 bg-washi"
                onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=40&h=40&fit=crop' }}
              />
            ) : (
              <div className="w-10 h-10 shrink-0 bg-shizen-border flex items-center justify-center">
                <i className="ti ti-photo-off text-sm text-ink-muted" />
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-ink m-0">{p.name}</p>
              <p className="text-xs text-ink-muted m-0 mt-[2px] font-mono">{p._id.slice(-8)}</p>
            </div>
          </div>
        )
      },
    },
    {
      key: 'category',
      label: 'หมวดหมู่',
      width: 140,
      render: (p) => (
        <span className="text-xs tracking-widest px-2 py-0.5 bg-shizen-border text-ink-muted">
          {p.category || '—'}
        </span>
      ),
    },
    {
      key: 'price',
      label: 'ราคา',
      width: 110,
      render: (p) => (
        <span className="text-sm font-shippori text-ink">
          ฿{p.price.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'stock',
      label: 'สต็อก',
      width: 90,
      render: (p) => (
        <span
          className={
            p.stock === 0
              ? 'text-xs font-semibold text-red-600'
              : p.stock <= 4
              ? 'text-xs font-semibold text-amber-900'
              : 'text-xs text-ink'
          }
        >
          {p.stock === 0 ? 'หมด' : `${p.stock}`}
        </span>
      ),
    },
    {
      key: 'featured',
      label: 'แนะนำ',
      width: 80,
      render: (p) => (
        <div
          onClick={(e) => { e.stopPropagation(); onToggleFeatured(p) }}
          className={`relative cursor-pointer shrink-0 rounded-full ${p.isFeatured ? 'bg-primary' : 'bg-[#D1CBC2]'}`}
          style={{ width: 36, height: 20 }}
        >
          <div
            className="absolute top-[3px] w-[14px] h-[14px] rounded-full bg-white shadow-sm transition-[left] duration-[180ms]"
            style={{ left: p.isFeatured ? 19 : 3 }}
          />
        </div>
      ),
    },
    {
      key: 'actions',
      label: '',
      width: 180,
      align: 'right',
      render: (p) => (
        <div className="flex gap-1.5 justify-end">
          <ActionButton icon="ti-pencil"  onClick={() => onEdit(p)}   hoverClass="hover:border-ink hover:text-ink" />
          <ActionButton icon="ti-package" onClick={() => onStock(p)}  hoverClass="hover:border-primary hover:text-primary" />
          <ActionButton icon="ti-trash"   onClick={() => onDelete(p)} hoverClass="hover:border-red-600 hover:text-red-600" />
        </div>
      ),
    },
  ]
}
