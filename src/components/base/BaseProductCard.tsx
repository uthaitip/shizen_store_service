import { Link } from 'react-router-dom'

export interface BaseProductCardProps {
  id: string | number
  name: string
  label?: string
  description?: string
  price: number
  image: string
  stock?: number
  onAdd: () => void
}

export default function BaseProductCard({ id, name, label, description, price, image, stock, onAdd }: BaseProductCardProps) {
  const outOfStock = stock !== undefined && stock === 0

  return (
    <article className="group flex flex-col border-r border-b border-shizen-border">
      <Link to={`/products/${id}`} className="overflow-hidden aspect-[3/4] block">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=800&fit=crop'
          }}
        />
      </Link>

      <div className="p-5 flex flex-col flex-1 bg-washi transition-colors duration-300 group-hover:bg-white">
        {label && (
          <span className="text-xs tracking-widest uppercase mb-2 font-medium text-primary">
            {label}
          </span>
        )}

        <Link to={`/products/${id}`}>
          <h3 className="font-sarabun text-xl leading-snug mb-1.5 text-ink hover:opacity-70 transition-opacity">
            {name}
          </h3>
        </Link>

        <p className="text-sm leading-relaxed mb-4 flex-1 line-clamp-2 text-ink-muted">
          {description}
        </p>

        <div className="flex items-center justify-between">
          <span className="font-sarabun text-xl text-ink font-semibold">
            ฿{price.toLocaleString()}
          </span>

          {outOfStock ? (
            <span className="text-xs tracking-widest uppercase text-ink-muted">
              หมดแล้ว
            </span>
          ) : (
            <button
              onClick={onAdd}
              className="w-8 h-8 flex items-center justify-center border border-ink text-ink text-base transition-all duration-200 hover:bg-ink hover:text-washi"
              aria-label={`เพิ่ม ${name}`}
            >
              +
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
