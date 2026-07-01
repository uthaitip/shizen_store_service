import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCmsOrders } from '../../hooks/useCmsOrders'
import { cmsProductApi, cmsOrdersApi, type CmsProduct } from '../../lib/api'
import StatCard from '../../components/base/StatCard'

const STATUS = {
  pending:   { label: 'รอดำเนินการ', color: '#92400E', bg: '#FEF3C7' },
  confirmed: { label: 'รับแล้ว',     color: '#1E40AF', bg: '#DBEAFE' },
  packing:   { label: 'กำลังแพ็ค',  color: '#6B21A8', bg: '#F3E8FF' },
  shipped:   { label: 'จัดส่งแล้ว', color: '#0F766E', bg: '#CCFBF1' },
  delivered: { label: 'ส่งถึงแล้ว', color: '#166534', bg: '#DCFCE7' },
  cancelled: { label: 'ยกเลิก',     color: '#991B1B', bg: '#FEE2E2' },
}

function primaryImage(p: CmsProduct) {
  return p.images?.find(img => img.isPrimary)?.url ?? p.images?.[0]?.url ?? ''
}

export default function Dashboard() {
  const { allOrders, counts } = useCmsOrders({ limit: 5 })
  const [lowStock, setLowStock] = useState<CmsProduct[]>([])
  const [productTotal, setProductTotal] = useState(0)
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalOrders, setTotalOrders] = useState(0)

  useEffect(() => {
    cmsProductApi.list({ limit: 100 }).then((res) => {
      const all = res?.data ?? []
      setProductTotal(all.length)
      setLowStock(all.filter((p) => p.stock <= 4).slice(0, 5))
    }).catch(() => {})

    cmsOrdersApi.dashboard().then((res) => {
      setTotalRevenue(res.data.totalRevenue)
      setTotalOrders(res.data.totalOrders)
    }).catch(() => {})
  }, [])

  const recentOrders = allOrders.slice(0, 5)

  return (
    <div>
      {/* Header */}
      <div className="px-8 pt-7 pb-6 border-b border-shizen-border bg-white">
        <p className="text-xs tracking-widest uppercase text-primary m-0 mb-[6px]">
          CMS · Overview
        </p>
        <h1 className="font-shippori text-3xl text-ink m-0">
          แดชบอร์ด
        </h1>
      </div>

      <div className="px-8 py-7">

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <StatCard
            icon="ti-currency-baht"
            label="ยอดขาย (จัดส่งแล้ว)"
            value={`฿${totalRevenue.toLocaleString()}`}
            sub="เฉพาะออเดอร์สำเร็จ"
            color="var(--gold)"
          />
          <StatCard
            icon="ti-package"
            label="ออเดอร์ทั้งหมด"
            value={totalOrders}
            sub={`รอดำเนินการ ${counts.pending} รายการ`}
            color="var(--ink)"
          />
          <StatCard
            icon="ti-leaf"
            label="สินค้าทั้งหมด"
            value={productTotal}
            sub={`สต็อกต่ำ ${lowStock.length} รายการ`}
            color="#16A34A"
          />
          <StatCard
            icon="ti-clock"
            label="รอดำเนินการ"
            value={counts.pending + counts.confirmed + counts.packing}
            sub="pending + confirmed + packing"
            color="#1E40AF"
          />
        </div>

        <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 320px' }}>

          {/* Recent orders */}
          <div className="border-[0.5px] border-shizen-border">
            <div className="flex items-center justify-between px-5 py-4 border-b border-shizen-border bg-white">
              <p className="text-xs font-medium text-ink m-0">ออเดอร์ล่าสุด</p>
              <Link
                to="/cms/orders"
                className="text-xs tracking-widest uppercase text-ink-muted no-underline hover:text-ink transition-colors"
              >
                ดูทั้งหมด →
              </Link>
            </div>

            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-washi">
                  {['#', 'ลูกค้า', 'วันที่', 'ยอดรวม', 'สถานะ'].map((h) => (
                    <th key={h} className="px-4 py-[10px] text-xs tracking-widest uppercase text-ink-muted font-medium text-left border-b border-shizen-border">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-xs text-ink-muted">
                      ยังไม่มีออเดอร์
                    </td>
                  </tr>
                ) : recentOrders.map((order, i) => {
                  const st = STATUS[order.status as keyof typeof STATUS]
                  const date = new Date(order.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
                  return (
                    <tr
                      key={order._id}
                      className={`bg-white ${i < recentOrders.length - 1 ? 'border-b border-shizen-border' : ''}`}
                    >
                      <td className="px-4 py-3 text-xs font-shippori text-ink">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink">{order.customer?.name}</td>
                      <td className="px-4 py-3 text-xs text-ink-muted">{date}</td>
                      <td className="px-4 py-3 text-xs font-shippori text-ink">
                        ฿{order.total.toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        {st && (
                          <span
                            className="text-xs tracking-widest uppercase px-2 py-[3px]"
                            style={{ background: st.bg, color: st.color }}
                          >
                            {st.label}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Low stock warning */}
          <div className="border-[0.5px] border-shizen-border">
            <div className="px-5 py-4 border-b border-shizen-border bg-white">
              <p className="text-xs font-medium text-ink m-0">สต็อกใกล้หมด</p>
              <p className="text-xs text-ink-muted m-0 mt-[3px]">สินค้าที่มีสต็อก ≤ 4 ชิ้น</p>
            </div>
            <div>
              {lowStock.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-ink-muted">
                  สต็อกทุกรายการปกติ
                </div>
              ) : lowStock.map((p, i) => {
                const img = primaryImage(p)
                return (
                  <div
                    key={p._id}
                    className={`flex items-center gap-3 px-4 py-3 bg-white ${i < lowStock.length - 1 ? 'border-b border-shizen-border' : ''}`}
                  >
                    {img ? (
                      <img
                        src={img}
                        alt={p.name}
                        className="w-9 h-9 object-cover shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=36&h=36&fit=crop' }}
                      />
                    ) : (
                      <div className="w-9 h-9 shrink-0 bg-shizen-border flex items-center justify-center">
                        <i className="ti ti-photo-off text-sm text-ink-muted" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-ink m-0 whitespace-nowrap overflow-hidden text-ellipsis">{p.name}</p>
                      <p className="text-xs text-ink-muted m-0 mt-[2px]">{p.category || '—'}</p>
                    </div>
                    <span className={`text-xs font-semibold shrink-0 ${p.stock === 0 ? 'text-red-600' : 'text-[#92400E]'}`}>
                      {p.stock === 0 ? 'หมด' : `${p.stock} ชิ้น`}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
