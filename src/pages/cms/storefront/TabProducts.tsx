import { type CmsProduct } from '../../../lib/api'
import { TabDesc } from './shared'

export default function TabProducts({ products }: { products: CmsProduct[] }) {
  return (
    <>
      <TabDesc icon="ti-plant-2" text="สินค้าที่แสดงในส่วน New Arrivals บนหน้าแรก — ติ๊กช่องหน้าสินค้าที่หน้า 'สินค้าทั้งหมด' เพื่อเพิ่มหรือนำออก" />

      <div className="flex items-center gap-2 px-[14px] py-[10px] bg-white border-[0.5px] border-shizen-border mb-3">
        <i className="ti ti-info-circle text-primary flex-shrink-0" style={{ fontSize: 13 }} />
        <span className="text-xs text-ink-muted leading-[1.6]">
          จัดการสินค้าแนะนำได้ที่หน้า{' '}
          <a href="/cms/products" className="text-ink font-medium no-underline border-b-[0.5px] border-ink">สินค้าทั้งหมด</a>
          {' '}— ติ๊กช่องด้านหน้าแถวสินค้าที่ต้องการ
        </span>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm font-semibold text-ink font-shippori">{products.length}</span>
        <span className="text-xs text-ink-muted">รายการที่เลือกไว้</span>
      </div>

      <div className="bg-white border-[0.5px] border-shizen-border">
        {products.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <i className="ti ti-plant-2 block mb-[10px]" style={{ fontSize: 32, color: 'var(--border)' }} />
            <p className="text-xs text-ink-muted m-0">ยังไม่มีสินค้าแนะนำ · ไปติ๊กสินค้าในหน้า สินค้าทั้งหมด</p>
          </div>
        ) : products.map((p, i) => {
          const img = p.images?.find((x) => x.isPrimary)?.url || p.images?.[0]?.url || ''
          return (
            <div key={p._id} className={`flex items-center gap-[14px] px-4 py-3 ${i < products.length - 1 ? 'border-b-[0.5px] border-shizen-border' : ''}`}>
              <div className="w-12 h-12 flex-shrink-0 overflow-hidden bg-washi border-[0.5px] border-shizen-border">
                {img
                  ? <img src={img} alt={p.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center"><i className="ti ti-photo-off" style={{ fontSize: 14, color: 'var(--border)' }} /></div>
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-shippori text-sm text-ink m-0 mb-[2px] overflow-hidden text-ellipsis whitespace-nowrap">{p.name}</p>
                <p className="text-xs text-ink-muted m-0 mb-[3px]">{p.category || '—'}</p>
                <p className="text-xs text-primary font-semibold m-0">฿{p.price.toLocaleString()}</p>
              </div>
              <span className={`text-xs flex-shrink-0 ${p.stock === 0 ? 'text-[#DC2626]' : p.stock <= 4 ? 'text-[#92400E]' : 'text-ink-muted'}`}>
                สต็อก {p.stock}
              </span>
            </div>
          )
        })}
      </div>
    </>
  )
}
