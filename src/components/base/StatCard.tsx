interface StatCardProps {
  icon: string
  label: string
  value: string | number
  sub?: string
  color?: string
}

export default function StatCard({ icon, label, value, sub, color = 'var(--gold)' }: StatCardProps) {
  return (
    <div className="border border-shizen-border px-6 py-5 bg-white" style={{ borderWidth: '0.5px' }}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="text-xs tracking-widest uppercase text-ink-muted m-0 mb-[10px]">
            {label}
          </p>
          <p className="font-shippori text-3xl text-ink m-0 mb-1 leading-none">
            {value}
          </p>
          {sub && <p className="text-xs text-ink-muted m-0">{sub}</p>}
        </div>
        <i className={`ti ${icon} text-xl shrink-0 mt-[2px]`} style={{ color, fontSize: 20 }} />
      </div>
    </div>
  )
}
