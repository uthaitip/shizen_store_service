import HeroSection from '../components/home/HeroSection'
import SectionDivider from '../components/home/SectionDivider'
import HomeProductCard from '../components/home/HomeProductCard'
import PromoBanner from '../components/home/PromoBanner'
import CategoryGrid from '../components/home/CategoryGrid'
import { useStorefrontConfigStore } from '../store/storefrontConfigStore'
import { useStorefrontDataStore } from '../store/storefrontDataStore'

export default function Home() {
  const { config } = useStorefrontConfigStore()
  const { newArrivalsProducts, categoryItems } = useStorefrontDataStore()

  return (
    <>
      {config.hero.visible && (
        <HeroSection
          badge={config.hero.badge}
          title={config.hero.title}
          subtitle={config.hero.subtitle}
          ctaPrimary={config.hero.ctaPrimary}
          ctaSecondary={config.hero.ctaSecondary}
          productName={config.hero.productName}
          productPrice={config.hero.productPrice}
          image={config.hero.image}
        />
      )}

      {config.newArrivals.visible && (
        <>
          <SectionDivider label={config.newArrivals.label} title={config.newArrivals.title} />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-shizen-border"
            >
              {newArrivalsProducts.map((p) => <HomeProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </>
      )}

      {config.promoBanner.visible && (
        <PromoBanner
          badge={config.promoBanner.badge}
          title={config.promoBanner.title}
          subtitle={config.promoBanner.subtitle}
          cta={config.promoBanner.cta}
          image={config.promoBanner.image}
        />
      )}

      {config.categories.visible && (
        <>
          <SectionDivider label={config.categories.label} title={config.categories.title} />
          <CategoryGrid categories={categoryItems} />
        </>
      )}

      <style>{`.hero-btn-primary:hover { opacity: 0.75; }`}</style>
    </>
  )
}
