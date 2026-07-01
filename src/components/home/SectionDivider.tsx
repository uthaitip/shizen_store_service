interface SectionDividerProps {
  label: string
  title: string
}

export default function SectionDivider({ label, title }: SectionDividerProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center gap-6">
      <span className="font-shippori text-4xl shrink-0 text-primary">
        {label}
      </span>
      <div className="flex-1 h-px bg-shizen-border" />
      <span className="text-xs tracking-widest uppercase shrink-0 text-ink-muted">
        {title}
      </span>
    </div>
  )
}
