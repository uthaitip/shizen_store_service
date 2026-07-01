import { Link } from 'react-router-dom'

export interface HeroProps {
  badge: string
  title: string
  subtitle: string
  ctaPrimary: string
  ctaSecondary: string
  productName: string
  productPrice: number
  image: string
}

export default function HeroSection({ badge, title, subtitle, ctaPrimary, ctaSecondary, image }: HeroProps) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-64px)]">
      <div className="flex flex-col justify-center px-8 md:px-14 lg:px-16 py-20 order-2 lg:order-1 bg-washi">
        <span className="text-sm tracking-widest uppercase mb-8 font-medium text-primary">
          {badge}
        </span>
        <h1 className="font-sarabun text-7xl lg:text-8xl leading-tight mb-6 font-bold text-ink whitespace-pre-line">
          {title}
        </h1>
        <p className="text-base leading-relaxed mb-10 max-w-sm text-ink-muted">
          {subtitle}
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <Link
            to="/products"
            className="hero-btn-primary inline-block px-8 py-3 text-xs tracking-widest uppercase transition-opacity duration-200 bg-ink text-washi"
          >
            {ctaPrimary}
          </Link>
          <Link
            to="/collections"
            className="text-xs tracking-widest uppercase border-b border-ink pb-0.5 text-ink"
          >
            {ctaSecondary}
          </Link>
        </div>
      </div>

      <div className="relative overflow-hidden order-1 lg:order-2 min-h-[55vw]">
        <img src={image} alt="Hero product" className="absolute inset-0 w-full h-full object-cover" />
      </div>
    </section>
  )
}
