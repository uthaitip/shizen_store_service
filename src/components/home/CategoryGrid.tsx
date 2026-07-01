import { Link } from 'react-router-dom'

export interface Category {
  id: string
  name: string
  nameJp: string
  image: string
}

export default function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-shizen-border">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/products?category=${cat.id}`}
            className="group relative overflow-hidden block"
            style={{ aspectRatio: '3/4' }}
          >
            <img
              src={cat.image}
              alt={cat.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=800&fit=crop'
              }}
            />
            <div
              className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-70"
              style={{ background: 'linear-gradient(to top, rgba(10,8,6,0.75) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)' }}
            />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <p className="font-shippori text-base mb-1 text-primary">{cat.nameJp}</p>
              <p className="text-base tracking-wide text-white">{cat.name}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
