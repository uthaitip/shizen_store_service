import { useProducts, PAGE_SIZE } from '../../hooks/useProducts'
import { useStorefrontDataStore } from '../../store/storefrontDataStore'
import ProductCard from '../../components/products/ProductCard'
import Pagination from '../../components/ui/Pagination'
import BaseInputField from '../../components/base/BaseInputField'
import BaseInputDropdown from '../../components/base/BaseInputDropdown'

export default function ProductList() {
  const {
    products, total, loading, categories,
    search, activeCategory, activeCollection,
    page,
    handleSearch, handleCategory, setPage, clearCollection,
  } = useProducts()

  const { collections } = useStorefrontDataStore()

  const activeCollectionData = activeCollection
    ? collections.find((c) => c.id === activeCollection)
    : null

  const categoryOptions = [
    { label: 'ทั้งหมด', value: '' },
    ...categories.map((c) => ({ label: c, value: c })),
  ]

  return (
    <div>
      <div className="mt-8">
        {/* Collection banner */}
        {activeCollectionData && (
          <div className="flex items-center gap-3 mb-6 px-4 py-3 border border-shizen-border bg-washi">
            <span className="font-shippori text-lg text-primary">{activeCollectionData.nameJp}</span>
            <span className="text-xs text-ink-muted">·</span>
            <span className="text-sm text-ink">{activeCollectionData.name}</span>
            <button
              onClick={clearCollection}
              className="ml-auto flex items-center gap-1.5 text-xs tracking-widest uppercase text-ink-muted hover:text-ink transition-colors"
            >
              <i className="ti ti-x text-xs" />
              ล้างตัวกรอง
            </button>
          </div>
        )}

        {/* Search + category filter */}
        <div className="flex gap-4 mb-8 flex-wrap items-end">
          <div className="w-full max-w-sm">
            <BaseInputField
              field={{ key: 'search', label: 'ค้นหาสินค้า', prefixIcon: 'ti-search', placeholder: 'ชื่อสินค้า หรือ คำอธิบาย...' }}
              value={search}
              onChange={handleSearch}
            />
          </div>
          <div className="w-48">
            <BaseInputDropdown
              field={{ key: 'category', label: 'หมวดหมู่', options: categoryOptions }}
              value={activeCategory}
              onChange={(v) => handleCategory(String(v))}
            />
          </div>
          <p className="text-xs text-ink-muted pb-[9px]">{total} รายการ</p>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 border-t border-l border-shizen-border">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <div key={i} className="flex flex-col border-r border-b border-shizen-border animate-pulse">
                <div className="aspect-[3/4] bg-shizen-border" />
                <div className="p-5 flex flex-col flex-1 gap-3">
                  <div className="h-2 w-16 bg-shizen-border rounded" />
                  <div className="h-4 w-3/4 bg-shizen-border rounded" />
                  <div className="h-3 w-full bg-shizen-border rounded" />
                  <div className="h-3 w-2/3 bg-shizen-border rounded" />
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <div className="h-5 w-20 bg-shizen-border rounded" />
                    <div className="w-8 h-8 bg-shizen-border rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-32 text-center">
            <p className="font-shippori text-4xl mb-3 text-shizen-border">空</p>
            <p className="text-sm text-ink-muted">ไม่พบสินค้าที่ค้นหา</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 border-t border-l border-shizen-border">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>

            <Pagination
              page={page}
              total={total}
              pageSize={PAGE_SIZE}
              onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
            />
          </>
        )}
      </div>
    </div>
  )
}
