import { useState } from 'react'
import { type CmsProduct } from '../../../lib/api'
import BaseInputField from '../../base/BaseInputField'

interface Props {
  product: CmsProduct
  saving: boolean
  onAdjust: (delta: number) => void
  onClose: () => void
}

export default function StockModal({ product, saving, onAdjust, onClose }: Props) {
  const [value, setValue] = useState('')

  const newStock = value === '' ? product.stock : Math.max(0, parseInt(value) || 0)
  const delta = value === '' ? 0 : newStock - product.stock

  const stockColorClass =
    product.stock === 0 ? 'text-red-600' : product.stock <= 4 ? 'text-amber-900' : 'text-ink'

  const deltaColorClass = delta > 0 ? 'text-green-800' : 'text-[#993C1D]'

  const handleSave = () => {
    if (delta !== 0) onAdjust(delta)
    else onClose()
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/[0.4] backdrop-blur-sm z-[200]"
      />

      {/* Modal */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] bg-washi border border-shizen-border shadow-2xl z-[201]"
        style={{ borderWidth: '0.5px' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b border-shizen-border bg-white"
          style={{ borderWidth: '0.5px' }}
        >
          <p className="font-shippori text-sm text-ink m-0">ปรับสต็อก</p>
          <button onClick={onClose} className="bg-transparent border-none cursor-pointer text-ink-muted p-1">
            <i className="ti ti-x text-sm" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-ink m-0 mb-1">{product.name}</p>
          <p className="text-xs text-ink-muted m-0 mb-[18px]">
            สต็อกปัจจุบัน:{' '}
            <span className={`font-semibold ${stockColorClass}`}>{product.stock} ชิ้น</span>
          </p>

          <BaseInputField
            field={{ key: 'stock-value', label: 'สต็อกใหม่', placeholder: '0' }}
            value={value}
            onChange={setValue}
            autoFocus
          />

          {delta !== 0 && (
            <p className={`text-xs mt-1.5 mb-0 ${deltaColorClass}`}>
              {delta > 0 ? `+${delta}` : delta} ชิ้น จาก {product.stock}
            </p>
          )}

          <div className="flex gap-2 mt-4">
            <button
              onClick={handleSave}
              disabled={saving || delta === 0}
              className="flex-1 py-[9px] text-xs tracking-widest bg-ink text-washi border-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
            <button
              onClick={onClose}
              className="px-5 py-[9px] text-xs bg-transparent text-ink-muted border border-shizen-border cursor-pointer"
              style={{ borderWidth: '0.5px' }}
            >
              ยกเลิก
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
