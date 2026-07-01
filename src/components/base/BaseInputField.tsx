import { useRef, useEffect } from 'react'

export interface InputFieldDef {
  key: string
  label?: string
  type?: 'text' | 'number' | 'email' | 'password' | 'tel' | 'date'
  placeholder?: string
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  width?: 'half' | 'full'
  prefixIcon?: string
  suffixIcon?: string
  maxLength?: number
  min?: number | string
  max?: number | string
  step?: number | string
  error?: string
}

interface Props {
  field: InputFieldDef
  value: string | number
  onChange: (value: string) => void
  onBlur?: () => void
  onSuffixClick?: () => void
  autoFocus?: boolean
}

export default function BaseInputField({ field, value, onChange, onBlur, onSuffixClick, autoFocus }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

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

      <div className={`relative ${field.width === 'half' ? 'w-[49%]' : 'w-full'}`}>
        {field.prefixIcon && (
          <span className="absolute inset-y-0 left-0 flex items-center pl-[10px] pointer-events-none text-ink-muted">
            <i className={`ti ${field.prefixIcon} text-sm`} />
          </span>
        )}

        <input
          ref={inputRef}
          id={field.key}
          type={field.type ?? 'text'}
          value={value}
          placeholder={field.placeholder}
          disabled={field.disabled}
          readOnly={field.readonly}
          maxLength={field.maxLength}
          min={field.min}
          max={field.max}
          step={field.step}
          className={[
            'w-full text-sm text-ink outline-none border transition-[border-color,box-shadow] duration-150',
            'focus:border-primary focus:ring-1 focus:ring-primary',
            field.prefixIcon ? 'px-[12px] py-[8px] pl-[36px]' : field.suffixIcon ? 'px-[12px] py-[8px] pr-[36px]' : 'px-[12px] py-[8px]',
            field.error ? 'border-red-300 ring-1 ring-red-300' : 'border-shizen-border',
            field.disabled ? 'bg-shizen-border cursor-not-allowed' : 'bg-washi cursor-auto',
          ].join(' ')}
          style={{ borderWidth: '0.5px' }}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
        />

        {field.suffixIcon && (
          <button
            type="button"
            onClick={onSuffixClick}
            className="absolute top-0 right-0 bottom-0 px-[10px] bg-transparent border-none cursor-pointer text-ink-muted flex items-center"
          >
            <i className={`ti ${field.suffixIcon} text-sm`} />
          </button>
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
