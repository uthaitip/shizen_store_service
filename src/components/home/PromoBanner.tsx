import { Link } from 'react-router-dom'

export interface PromoBannerProps {
  badge: string
  title: string
  subtitle: string
  cta: string
  image: string
}

export default function PromoBanner({ badge, title, subtitle, cta, image }: PromoBannerProps) {
  return (
    <div className="my-20 border-t border-b border-shizen-border">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="overflow-hidden min-h-[400px]">
          <img
            src={image}
            alt="Wabi-Sabi Collection"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-10 md:px-16 py-16 bg-ink">
          <span className="text-xs tracking-widest uppercase mb-6 font-medium text-primary">
            {badge}
          </span>
          <h2
            className="font-sarabun text-5xl md:text-6xl font-bold leading-snug mb-5 text-washi whitespace-pre-line"
          >
            {title}
          </h2>
          <p className="text-base leading-relaxed mb-8 max-w-sm" style={{ color: '#9A9590' }}>
            {subtitle}
          </p>
          <Link
            to="/collections"
            className="promo-btn self-start text-xs tracking-widest uppercase border py-3 px-6 transition-all duration-200 border-washi text-washi"
          >
            {cta}
          </Link>
        </div>
      </div>
      <style>{`.promo-btn:hover { background: var(--bg); color: var(--ink); }`}</style>
    </div>
  )
}
