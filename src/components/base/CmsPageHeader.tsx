interface Action {
  label: string
  icon?: string
  onClick: () => void
}

interface Props {
  badge: string
  title: string
  action?: Action
}

export default function CmsPageHeader({ badge, title, action }: Props) {
  return (
    <div className="px-8 pt-7 pb-6 border-b border-shizen-border bg-white flex items-end justify-between" style={{ borderBottomWidth: '0.5px' }}>
      <div>
        <p className="text-sm tracking-widest uppercase text-primary m-0 mb-1.5">
          {badge}
        </p>
        <h1 className="font-shippori text-2xl text-ink m-0">
          {title}
        </h1>
      </div>

      {action && (
        <button
          onClick={action.onClick}
          className="flex items-center gap-1.5 bg-ink text-washi border-none px-[18px] py-2 text-sm tracking-widest cursor-pointer"
        >
          {action.icon && <i className={`ti ${action.icon} text-sm`} />}
          {action.label}
        </button>
      )}
    </div>
  )
}
