import { useCartStore } from '../../store/cartStore'

export default function CartButton() {
  const { totalItems, openDrawer } = useCartStore()
  const count = totalItems()

  return (
    <button
      onClick={openDrawer}
      className="relative flex items-center border border-shizen-border text-ink px-[10px] py-[7px] bg-transparent cursor-pointer transition-all duration-200 hover:bg-ink hover:text-washi hover:border-ink"
    >
      <i className="ti ti-shopping-bag text-base" />
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary text-ink text-xs font-bold flex items-center justify-center">
          {count}
        </span>
      )}
    </button>
  )
}
