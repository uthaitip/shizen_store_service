import { useState, useEffect, useCallback } from 'react'
import { storefrontApi, type StorefrontFullData, type CmsProduct, type StorefrontCategory, type StorefrontCollection } from '../../lib/api'
import { DEFAULT_CONFIG, type AboutConfig, type StorefrontConfig } from '../../store/storefrontConfigStore'
import { type SectionKey } from './storefront/shared'
import TabOverview from './storefront/TabOverview'
import TabProducts from './storefront/TabProducts'
import TabCategories from './storefront/TabCategories'
import TabCollections from './storefront/TabCollections'
import TabAbout from './storefront/TabAbout'

const DEFAULT_CATEGORY_ITEMS: StorefrontCategory[] = [
  { id: '1', name: 'บอนไซ', nameJp: '盆栽', image: 'https://images.unsplash.com/photo-1601758124096-4f98d88ee2a2?w=600&h=800&fit=crop&crop=center' },
  { id: '2', name: 'สวนถาด', nameJp: '盆景', image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&h=800&fit=crop&crop=center' },
  { id: '3', name: 'กระถางและถาด', nameJp: '鉢', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&h=800&fit=crop&crop=center' },
  { id: '4', name: 'อุปกรณ์ดูแล', nameJp: '道具', image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=800&fit=crop&crop=center' },
]

const DEFAULT_COLLECTIONS: StorefrontCollection[] = [
  { id: 'beginners', nameJp: '初心者', name: 'สำหรับมือใหม่', desc: 'คอลเลกชันที่คัดสรรมาสำหรับผู้เริ่มต้น ดูแลง่าย ทนทาน', items: 12, image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&h=800&fit=crop&crop=center', tag: 'เริ่มต้นเลย', featured: true },
  { id: 'wabi-sabi', nameJp: '侘び寂び', name: 'Wabi-Sabi', desc: 'ชิ้นงานที่สะท้อนความงามในความไม่สมบูรณ์', items: 8, image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=900&h=700&fit=crop&crop=center', tag: 'เซน' },
  { id: 'indoor', nameJp: '室内', name: 'สวนในบ้าน', desc: 'พรรณไม้เหมาะกับพื้นที่ในร่ม', items: 15, image: 'https://images.unsplash.com/photo-1599598425947-5202edd56bdb?w=900&h=700&fit=crop&crop=center', tag: 'อินดอร์' },
]

type Tab = 'overview' | 'products' | 'categories' | 'collections' | 'about'

export default function CmsStorefront() {
  const [tab, setTab] = useState<Tab>('overview')
  const [config, setConfig] = useState<StorefrontConfig>(DEFAULT_CONFIG)
  const [products, setProductsState] = useState<CmsProduct[]>([])
  const [categoryItems, setCategoryItemsState] = useState<StorefrontCategory[]>(DEFAULT_CATEGORY_ITEMS)
  const [collections, setCollectionsState] = useState<StorefrontCollection[]>(DEFAULT_COLLECTIONS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    storefrontApi.get().then((res) => {
      const d = res?.data
      if (d) {
        const ms = <T extends { visible?: boolean }>(db: T | null | undefined, def: T): T =>
          db ? { ...def, ...db, visible: db.visible ?? def.visible } : def
        setConfig({
          hero:        ms(d.hero,        DEFAULT_CONFIG.hero),
          newArrivals: ms(d.newArrivals, DEFAULT_CONFIG.newArrivals),
          promoBanner: ms(d.promoBanner, DEFAULT_CONFIG.promoBanner),
          categories:  ms(d.categories,  DEFAULT_CONFIG.categories),
          about:       d.about ?? DEFAULT_CONFIG.about,
        })
        if (d.newArrivalsProducts?.length) setProductsState(d.newArrivalsProducts)
        if (d.categoryItems?.length)       setCategoryItemsState(d.categoryItems)
        if (d.collections?.length)         setCollectionsState(d.collections)
      }
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const patch = useCallback(async (body: Partial<StorefrontFullData>) => {
    setSaving(true)
    setSaveError('')
    try { await storefrontApi.patch(body) }
    catch { setSaveError('บันทึกไม่สำเร็จ กรุณาลองใหม่'); setTimeout(() => setSaveError(''), 3000) }
    finally { setSaving(false) }
  }, [])

  const handleToggle = (section: SectionKey) => {
    const updated = { ...config, [section]: { ...config[section], visible: !config[section].visible } }
    setConfig(updated)
    patch({ [section]: updated[section] } as Partial<StorefrontFullData>)
  }

  const handleUpdateSection = (section: SectionKey, data: Record<string, unknown>) => {
    const updated = { ...config, [section]: { ...config[section], ...data } }
    setConfig(updated)
    patch({ [section]: updated[section] } as Partial<StorefrontFullData>)
  }

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG); setProductsState([])
    setCategoryItemsState(DEFAULT_CATEGORY_ITEMS); setCollectionsState(DEFAULT_COLLECTIONS)
    patch({ hero: DEFAULT_CONFIG.hero, newArrivals: DEFAULT_CONFIG.newArrivals, promoBanner: DEFAULT_CONFIG.promoBanner, categories: DEFAULT_CONFIG.categories, about: DEFAULT_CONFIG.about, newArrivalsProducts: [], categoryItems: DEFAULT_CATEGORY_ITEMS, collections: DEFAULT_COLLECTIONS })
  }

  const handleCategoriesChange  = (u: StorefrontCategory[])   => { setCategoryItemsState(u);  patch({ categoryItems: u }) }
  const handleCollectionsChange = (u: StorefrontCollection[]) => { setCollectionsState(u);    patch({ collections: u }) }

  const handleSaveAboutSection = (key: keyof AboutConfig, data: unknown) => {
    const updatedAbout = { ...config.about, [key]: data } as AboutConfig
    setConfig((c) => ({ ...c, about: updatedAbout }))
    patch({ about: updatedAbout })
  }

  const TABS: { key: Tab; label: string; icon: string; count?: number }[] = [
    { key: 'overview',    label: 'ภาพรวม',      icon: 'ti-layout-dashboard' },
    { key: 'products',    label: 'สินค้าแนะนำ', icon: 'ti-plant-2',           count: products.length },
    { key: 'categories',  label: 'หมวดหมู่',     icon: 'ti-category',          count: categoryItems.length },
    { key: 'collections', label: 'คอลเลกชัน',   icon: 'ti-stack-2',           count: collections.length },
    { key: 'about',       label: 'เกี่ยวกับเรา', icon: 'ti-info-circle' },
  ]

  return (
    <div className="min-h-screen bg-washi">

      {/* Header */}
      <div className="px-8 pt-6 pb-0 border-b-[0.5px] border-shizen-border bg-white">
        <div className="flex items-start justify-between mb-[18px]">
          <div>
            <p className="text-xs tracking-widest uppercase text-primary m-0 mb-[5px]">CMS · Storefront</p>
            <h1 className="font-shippori text-2xl text-ink m-0">ควบคุมหน้าร้าน</h1>
          </div>
          <div className="flex items-center gap-[10px] mt-[2px]">
            {saving && (
              <div className="flex items-center gap-[5px] text-xs text-ink-muted">
                <i className="ti ti-loader-2 animate-spin" style={{ fontSize: 13 }} />กำลังบันทึก
              </div>
            )}
            {saveError && <span className="text-xs text-[#993C1D]"><i className="ti ti-alert-circle" style={{ fontSize: 12 }} /> {saveError}</span>}
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-[6px] bg-ink text-washi px-[14px] py-[7px] text-xs tracking-widest uppercase no-underline"
            >
              <i className="ti ti-eye" style={{ fontSize: 12 }} />ดูหน้าร้าน
            </a>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex">
          {TABS.map(({ key, label, icon, count }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-[6px] px-4 py-[9px] text-xs bg-transparent border-none border-b-2 cursor-pointer whitespace-nowrap transition-colors duration-150 ${tab === key ? 'border-ink text-ink font-medium' : 'border-transparent text-ink-muted font-normal'}`}
            >
              <i className={`ti ${icon}`} style={{ fontSize: 13 }} />
              {label}
              {count !== undefined && (
                <span className={`text-xs px-[6px] py-[1px] rounded-[10px] leading-4 min-w-[20px] text-center ${tab === key ? 'bg-ink text-white' : 'bg-shizen-border text-ink-muted'}`}>{count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-8 py-6 max-w-[960px] mx-auto">
        {loading ? (
          <div className="text-center py-[80px] text-ink-muted">
            <i className="ti ti-loader-2 animate-spin block mb-3" style={{ fontSize: 28 }} />
            <p className="text-xs m-0">กำลังโหลดข้อมูล…</p>
          </div>
        ) : (
          <>
            {tab === 'overview'    && <TabOverview config={config} onToggle={handleToggle} onUpdateSection={handleUpdateSection} onReset={handleReset} />}
            {tab === 'products'    && <TabProducts products={products} />}
            {tab === 'categories'  && <TabCategories items={categoryItems} onChange={handleCategoriesChange} />}
            {tab === 'collections' && <TabCollections cols={collections} onChange={handleCollectionsChange} />}
            {tab === 'about'       && <TabAbout about={config.about} onSaveSection={handleSaveAboutSection} />}
          </>
        )}
      </div>
    </div>
  )
}
