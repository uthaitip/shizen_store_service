import { useState } from 'react'
import { type Address } from '../../types'
import AddressForm from './AddressForm'

interface Props {
  addresses: Address[]
  selectedId: string | null
  loading: boolean
  onClose: () => void
  onConfirm: (id: string) => void
  onAdd: (data: Omit<Address, 'id'>) => Promise<boolean>
  onEdit: (id: string, data: Omit<Address, 'id'>) => Promise<boolean>
  onRemove: (id: string) => Promise<boolean>
  onSetDefault: (id: string) => Promise<void>
}

type Mode = 'list' | 'add' | 'edit'

export default function AddressPickerModal({
  addresses, selectedId, loading,
  onClose, onConfirm, onAdd, onEdit, onRemove, onSetDefault,
}: Props) {
  const [pendingId, setPendingId] = useState<string | null>(selectedId)
  const [mode, setMode] = useState<Mode>('list')
  const [editingId, setEditingId] = useState<string | null>(null)

  const handleAdd = async (data: Omit<Address, 'id'>) => {
    const ok = await onAdd(data)
    if (ok) setMode('list')
  }

  const handleEdit = async (data: Omit<Address, 'id'>) => {
    if (!editingId) return
    const ok = await onEdit(editingId, data)
    if (ok) { setMode('list'); setEditingId(null) }
  }

  const handleRemove = async (id: string) => {
    if (pendingId === id) setPendingId(null)
    await onRemove(id)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/[0.42] backdrop-blur-[2px] z-[200]"
      />

      {/* Modal */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] max-h-[88vh] bg-white flex flex-col shadow-[0_24px_64px_rgba(0,0,0,0.18)] z-[201]">

        {/* Header */}
        <div className="px-5 pt-4 pb-[14px] border-b border-shizen-border flex items-center gap-[10px] shrink-0" style={{ borderWidth: '0.5px' }}>
          {mode !== 'list' && (
            <button
              onClick={() => { setMode('list'); setEditingId(null) }}
              className="bg-transparent border-none cursor-pointer text-ink-muted p-[2px_4px_2px_0] flex items-center"
            >
              <i className="ti ti-arrow-left text-sm" />
            </button>
          )}
          <div className="flex-1">
            <p className="text-xs tracking-widest uppercase text-primary mb-[1px] m-0">
              ที่อยู่จัดส่ง
            </p>
            <p className="font-shippori text-sm text-ink m-0">
              {mode === 'list' ? 'เลือกที่อยู่' : mode === 'add' ? 'เพิ่มที่อยู่ใหม่' : 'แก้ไขที่อยู่'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="bg-transparent border-none cursor-pointer text-ink-muted text-sm p-1 leading-none"
          >
            <i className="ti ti-x" />
          </button>
        </div>

        {/* Body */}
        <div className={`flex-1 overflow-y-auto ${mode === 'list' ? '' : 'px-5 pt-5 pb-1'}`}>

          {mode === 'add' && (
            <AddressForm onSave={handleAdd} onCancel={() => setMode('list')} showCancel />
          )}

          {mode === 'edit' && editingId && (
            <AddressForm
              initial={addresses.find(a => a.id === editingId)}
              onSave={handleEdit}
              onCancel={() => { setMode('list'); setEditingId(null) }}
              showCancel
            />
          )}

          {mode === 'list' && (
            loading ? (
              <div className="px-5 py-4">
                {[1, 2].map(i => (
                  <div key={i} className="h-[88px] bg-washi border border-shizen-border mb-2" style={{ borderWidth: '0.5px' }} />
                ))}
              </div>
            ) : (
              <>
                {addresses.length === 0 && (
                  <p className="text-xs text-ink-muted text-center px-5 pt-8 pb-4">
                    ยังไม่มีที่อยู่ที่บันทึกไว้
                  </p>
                )}

                {addresses.map(addr => {
                  const isChosen = pendingId === addr.id
                  return (
                    <div
                      key={addr.id}
                      onClick={() => setPendingId(addr.id)}
                      className={`flex gap-3 px-5 py-[14px] cursor-pointer border-b border-shizen-border transition-colors duration-100 ${isChosen ? 'bg-[#FAFAF8] border-l-[3px] border-l-ink' : 'bg-white border-l-[3px] border-l-transparent'}`}
                      style={{ borderBottomWidth: '0.5px' }}
                    >
                      {/* Radio dot */}
                      <div className={`mt-[3px] shrink-0 w-4 h-4 rounded-full flex items-center justify-center transition-all duration-150 border-[1.5px] ${isChosen ? 'border-ink' : 'border-shizen-border'}`}>
                        {isChosen && <div className="w-2 h-2 rounded-full bg-ink" />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`text-xs tracking-widest uppercase px-[7px] py-[2px] transition-all duration-150 ${isChosen ? 'bg-ink text-washi' : 'bg-shizen-border text-ink-muted'}`}>
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="text-xs tracking-widest uppercase px-[7px] py-[2px] bg-[#FEF3C7] text-[#92400E]">
                              ค่าเริ่มต้น
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-ink m-0 mb-[2px]">
                          {addr.name} · {addr.phone}
                        </p>
                        <p className="text-xs text-ink-muted m-0 leading-[1.55]">
                          {addr.address}
                        </p>

                        {/* Row actions */}
                        <div className="flex gap-[14px] mt-[9px]" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => { setEditingId(addr.id); setMode('edit') }}
                            className="text-xs tracking-widest uppercase bg-transparent border-none cursor-pointer text-ink-muted p-0 hover:text-ink transition-colors"
                          >
                            แก้ไข
                          </button>
                          {!addr.isDefault && (
                            <button
                              onClick={() => onSetDefault(addr.id)}
                              className="text-xs tracking-widest uppercase bg-transparent border-none cursor-pointer text-ink-muted p-0 hover:text-ink transition-colors"
                            >
                              ตั้งเป็นค่าเริ่มต้น
                            </button>
                          )}
                          <button
                            onClick={() => handleRemove(addr.id)}
                            className="text-xs tracking-widest uppercase bg-transparent border-none cursor-pointer text-ink-muted p-0 ml-auto hover:text-[#993C1D] transition-colors"
                          >
                            ลบ
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}

                {/* Add new address row */}
                <button
                  onClick={() => setMode('add')}
                  className="flex items-center gap-[10px] w-full px-5 py-[14px] bg-transparent border-none cursor-pointer border-b border-shizen-border hover:bg-washi transition-colors"
                  style={{ borderBottomWidth: '0.5px' }}
                >
                  <div className="w-[22px] h-[22px] border border-dashed border-shizen-border flex items-center justify-center shrink-0">
                    <i className="ti ti-plus text-xs text-ink-muted" />
                  </div>
                  <span className="text-xs text-ink">เพิ่มที่อยู่ใหม่</span>
                </button>
              </>
            )
          )}
        </div>

        {/* Footer — confirm button (list mode only) */}
        {mode === 'list' && !loading && (
          <div className="px-5 py-3 border-t border-shizen-border shrink-0" style={{ borderTopWidth: '0.5px' }}>
            <button
              onClick={() => pendingId && onConfirm(pendingId)}
              disabled={!pendingId}
              className={`w-full py-[11px] border-none text-xs tracking-widest uppercase ${pendingId ? 'bg-ink text-washi cursor-pointer' : 'bg-shizen-border text-ink-muted cursor-not-allowed'}`}
            >
              ยืนยัน
            </button>
          </div>
        )}
      </div>
    </>
  )
}
