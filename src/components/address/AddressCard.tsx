import { Address } from '../../types'

interface AddressCardProps {
  addr: Address
  selected: boolean
  onSelect: () => void
  onEdit: () => void
  onRemove: () => void
  onSetDefault: () => void
}

export default function AddressCard({ addr, selected, onSelect, onEdit, onRemove, onSetDefault }: AddressCardProps) {
  return (
    <div
      onClick={onSelect}
      className={`border px-[18px] py-4 cursor-pointer relative transition-[border-color] duration-150 ${selected ? 'border-ink bg-white' : 'border-shizen-border bg-washi'}`}
      style={{ borderWidth: selected ? '1px' : '1px' }}
    >
      {selected && (
        <div className="absolute top-0 left-0 w-[3px] h-full bg-ink" />
      )}

      {/* Top row */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className={`text-xs tracking-widest uppercase px-[7px] py-[2px] transition-all duration-150 ${selected ? 'bg-ink text-washi' : 'bg-shizen-border text-ink-muted'}`}>
            {addr.label}
          </span>
          {addr.isDefault && (
            <span className="text-xs tracking-widest uppercase px-[7px] py-[2px] bg-[#FEF3C7] text-[#92400E]">
              ค่าเริ่มต้น
            </span>
          )}
        </div>

        {/* Radio dot */}
        <div className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center transition-all duration-150 border-[1.5px] ${selected ? 'border-ink' : 'border-shizen-border'}`}>
          {selected && <div className="w-2 h-2 rounded-full bg-ink" />}
        </div>
      </div>

      <p className="text-sm font-medium mb-0.5 text-ink">{addr.name}</p>
      <p className="text-xs mb-1 text-ink-muted">{addr.phone}</p>
      <p className="text-xs leading-5 text-ink-muted">{addr.address}</p>

      {/* Actions */}
      <div
        className="flex items-center gap-4 mt-3 pt-3 border-t border-shizen-border"
        style={{ borderTopWidth: '0.5px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onEdit}
          className="text-xs tracking-widest uppercase bg-transparent border-0 cursor-pointer text-ink-muted p-0 transition-colors hover:text-ink"
        >
          แก้ไข
        </button>
        {!addr.isDefault && (
          <button
            onClick={onSetDefault}
            className="text-xs tracking-widest uppercase bg-transparent border-0 cursor-pointer text-ink-muted p-0 transition-colors hover:text-ink"
          >
            ตั้งเป็นค่าเริ่มต้น
          </button>
        )}
        <button
          onClick={onRemove}
          className="text-xs tracking-widest uppercase bg-transparent border-0 cursor-pointer text-ink-muted p-0 ml-auto transition-colors hover:text-[#993C1D]"
        >
          ลบ
        </button>
      </div>
    </div>
  )
}
