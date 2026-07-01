type Variant = 'danger' | 'warning' | 'success' | 'info'

const VARIANT: Record<Variant, { icon: string; color: string; ringColor: string; btnBg: string }> = {
  danger:  { icon: 'ti-x',              color: '#C0392B', ringColor: '#fca5a5', btnBg: '#C0392B' },
  warning: { icon: 'ti-alert-triangle', color: '#D97706', ringColor: '#FCD34D', btnBg: '#D97706' },
  success: { icon: 'ti-check',          color: '#16A34A', ringColor: '#86efac', btnBg: '#16A34A' },
  info:    { icon: 'ti-info-circle',    color: 'var(--ink)', ringColor: 'var(--border)', btnBg: 'var(--ink)' },
}

interface ConfirmModalProps {
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: Variant
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
}

export default function ConfirmModal({
  title,
  message,
  confirmLabel = 'ยืนยัน',
  cancelLabel = 'ยกเลิก',
  variant = 'info',
  loading = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const v = VARIANT[variant]

  return (
    <div
      className="fixed inset-0 bg-[rgba(26,26,26,0.45)] backdrop-blur-[3px] z-[300] flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="w-[380px] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.18)] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-[14px] right-[14px] bg-transparent border-none cursor-pointer text-ink-muted text-base leading-none flex items-center justify-center"
        >
          <i className="ti ti-x" />
        </button>

        {/* Icon circle */}
        <div className="pt-9 flex justify-center">
          <div
            className="w-16 h-16 rounded-full border-2 flex items-center justify-center"
            style={{ borderColor: v.ringColor }}
          >
            <i className={`ti ${v.icon} text-3xl`} style={{ color: v.color }} />
          </div>
        </div>

        {/* Text */}
        <div className="px-8 pt-5 pb-6 text-center">
          <p className="font-shippori text-lg text-ink m-0 mb-[10px] font-semibold">
            {title}
          </p>
          {message && (
            <p className="text-sm text-ink-muted m-0 leading-[1.7]">
              {message}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="px-8 pb-7 flex gap-[10px]">
          <button
            onClick={onClose}
            disabled={loading}
            className={`flex-1 py-[9px] text-sm bg-washi border border-shizen-border text-ink-muted tracking-wider ${loading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            style={{ borderWidth: '0.5px' }}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 py-[9px] text-sm text-white border-none tracking-wider ${loading ? 'cursor-not-allowed opacity-65' : 'cursor-pointer'}`}
            style={{ background: v.btnBg }}
          >
            {loading ? '...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
