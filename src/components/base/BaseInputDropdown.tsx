import { useState, useRef, useEffect } from 'react'

export interface DropdownOption {
  label: string
  value: string | number
}

export interface DropdownFieldDef {
  key: string
  label: string
  options: DropdownOption[]
  placeholder?: string
  required?: boolean
  disabled?: boolean
  width?: 'half' | 'full'
  error?: string
}

interface Props {
  field: DropdownFieldDef
  value: string | number
  onChange: (value: string | number) => void
  onBlur?: () => void
}

export default function BaseInputDropdown({ field, value, onChange, onBlur }: Props) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const selected = field.options.find((o) => o.value === value)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        onBlur?.()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onBlur])

  const handleSelect = (opt: DropdownOption) => {
    onChange(opt.value)
    setOpen(false)
    onBlur?.()
  }

  return (
    <div className={field.width === 'half' ? 'w-[49%]' : 'w-full'}>
      {field.label && (
        <label htmlFor={field.key} className="block text-xs text-ink-muted mb-1.5">
          {field.label}
          {field.required && (
            <span className="text-red-600 font-bold ml-[3px]">*</span>
          )}
        </label>
      )}

      <div ref={containerRef} className="relative">
        <button
          id={field.key}
          type="button"
          disabled={field.disabled}
          className={[
            'w-full px-[12px] py-[8px] pr-[32px] text-sm outline-none border text-left flex items-center justify-between select-none',
            field.error ? 'border-red-300' : 'border-shizen-border',
            field.disabled ? 'bg-shizen-border cursor-not-allowed' : 'bg-washi cursor-pointer',
            selected ? 'text-ink' : 'text-ink-muted',
          ].join(' ')}
          style={{ borderWidth: '0.5px' }}
          onClick={() => !field.disabled && setOpen((v) => !v)}
        >
          <span>{selected?.label ?? field.placeholder ?? '—'}</span>
          <i
            className={`ti ${open ? 'ti-chevron-up' : 'ti-chevron-down'} text-xs text-ink-muted absolute right-[10px] top-1/2 -translate-y-1/2`}
          />
        </button>

        {open && (
          <div
            className="absolute top-full left-0 right-0 z-20 bg-white border border-shizen-border border-t-0 max-h-[200px] overflow-y-auto shadow-lg"
            style={{ borderWidth: '0.5px' }}
          >
            {field.options.length === 0 ? (
              <div className="px-[12px] py-[10px] text-sm text-ink-muted">ไม่มีตัวเลือก</div>
            ) : field.options.map((opt) => (
              <div
                key={opt.value}
                onMouseDown={() => handleSelect(opt)}
                className={[
                  'px-[12px] py-[8px] text-sm cursor-pointer border-b border-shizen-border flex items-center justify-between hover:bg-washi',
                  opt.value === value ? 'text-primary bg-washi' : 'text-ink bg-white',
                ].join(' ')}
                style={{ borderBottomWidth: '0.5px' }}
              >
                {opt.label}
                {opt.value === value && <i className="ti ti-check text-xs text-primary" />}
              </div>
            ))}
          </div>
        )}
      </div>

      {field.error && (
        <span className="text-xs text-red-600 mt-1 block">
          {field.error}
        </span>
      )}
    </div>
  )
}
