import { useEffect, useRef, useState } from 'react'
import { storefrontApi, type CmsProduct } from '../lib/api'
import { useStorefrontConfigStore, DEFAULT_CONFIG } from '../store/storefrontConfigStore'
import { useStorefrontDataStore, DEFAULT_COLLECTIONS, DEFAULT_CATEGORY_ITEMS, type HomeProduct } from '../store/storefrontDataStore'

function toHomeProduct(p: CmsProduct): HomeProduct {
  return {
    id:          p._id,
    name:        p.name,
    nameJp:      '',
    description: p.description,
    price:       p.price,
    image:       p.images?.find((i) => i.isPrimary)?.url || p.images?.[0]?.url || '',
    tag:         p.category || '',
  }
}

export function useStorefrontInit() {
  const hydrateConfig = useStorefrontConfigStore((s) => s.hydrate)
  const hydrateData   = useStorefrontDataStore((s) => s.hydrate)
  const [loading, setLoading] = useState(true)
  const done = useRef(false)

  useEffect(() => {
    if (done.current) return
    done.current = true

    storefrontApi.get().then((res) => {
      const d = res?.data
      if (!d) return

      const merge = <T extends { visible?: boolean }>(db: T | undefined | null, def: T): T =>
        db ? { ...def, ...db, visible: db.visible ?? def.visible } : def

      hydrateConfig({
        hero:        merge(d.hero,        DEFAULT_CONFIG.hero),
        newArrivals: merge(d.newArrivals, DEFAULT_CONFIG.newArrivals),
        promoBanner: merge(d.promoBanner, DEFAULT_CONFIG.promoBanner),
        categories:  merge(d.categories,  DEFAULT_CONFIG.categories),
        about: d.about ? {
          hero:       d.about.hero       ?? DEFAULT_CONFIG.about.hero,
          story:      d.about.story      ?? DEFAULT_CONFIG.about.story,
          philosophy: d.about.philosophy ?? DEFAULT_CONFIG.about.philosophy,
          standards:  d.about.standards  ?? DEFAULT_CONFIG.about.standards,
          cta:        d.about.cta        ?? DEFAULT_CONFIG.about.cta,
        } : DEFAULT_CONFIG.about,
      })

      hydrateData({
        newArrivalsProducts: d.newArrivalsProducts?.length ? d.newArrivalsProducts.map(toHomeProduct) : [],
        categoryItems:       d.categoryItems?.length       ? d.categoryItems       : DEFAULT_CATEGORY_ITEMS,
        collections:         d.collections?.length         ? d.collections         : DEFAULT_COLLECTIONS,
      })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [hydrateConfig, hydrateData])

  return { loading }
}
