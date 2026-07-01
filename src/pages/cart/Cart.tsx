import { Link } from "react-router-dom";
import { useCartStore } from "../../store/cartStore";

export default function Cart() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } =
    useCartStore();

  if (items.length === 0) {
    return (
      <div className="py-32 text-center">
        <p className="font-shippori text-5xl mb-4 text-shizen-border">空</p>
        <p className="text-sm mb-8 text-ink-muted">ตะกร้าของคุณว่างเปล่า</p>
        <Link
          to="/products"
          className="text-xs tracking-widest uppercase px-8 py-3 transition-opacity hover:opacity-75 bg-ink text-washi"
        >
          เลือกสินค้า
        </Link>
      </div>
    );
  }

  const shipping = 0;
  const total = totalPrice() + shipping;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page header */}
      <div className="mb-10">
        <p className="text-xs tracking-widest uppercase mb-3 text-primary">
          買い物かご · Cart
        </p>
        <div className="flex items-end justify-between gap-4">
          <h1 className="font-shippori text-4xl text-ink">ตะกร้าสินค้า</h1>
          <span className="text-sm pb-1 text-ink-muted">
            {items.length} รายการ
          </span>
        </div>
        <div className="mt-4 h-px bg-shizen-border" />
      </div>

      {/* Item list */}
      <div className="border border-shizen-border">
        {items.map(({ product, quantity }, idx) => (
          <div
            key={product.id}
            className={`flex items-center gap-5 px-6 py-5${idx < items.length - 1 ? " border-b border-shizen-border" : ""}`}
          >
            {/* Image */}
            <Link to={`/products/${product.id}`} className="shrink-0">
              <img
                src={product.image}
                alt={product.name}
                className="w-20 h-20 object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=80&h=80&fit=crop";
                }}
              />
            </Link>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <span className="text-xs tracking-widest uppercase text-primary">
                {product.category}
              </span>
              <Link to={`/products/${product.id}`}>
                <p className="font-shippori text-base leading-snug mt-0.5 hover:opacity-70 transition-opacity text-ink">
                  {product.name}
                </p>
              </Link>
              <p className="text-xs mt-1 text-ink-muted">
                ฿{product.price.toLocaleString()} / ชิ้น
              </p>
            </div>

            {/* Qty controls */}
            <div className="flex items-center border border-shizen-border shrink-0">
              <button
                onClick={() => updateQuantity(product.id, quantity - 1)}
                className="w-8 h-8 flex items-center justify-center text-base transition-colors duration-150 hover:bg-gray-100 text-ink"
                aria-label="ลด"
              >
                −
              </button>
              <span className="w-10 text-center text-sm select-none text-ink border-l border-r border-shizen-border">
                {quantity}
              </span>
              <button
                onClick={() => updateQuantity(product.id, quantity + 1)}
                className="w-8 h-8 flex items-center justify-center text-base transition-colors duration-150 hover:bg-gray-100 text-ink"
                aria-label="เพิ่ม"
              >
                +
              </button>
            </div>

            {/* Subtotal */}
            <p className="font-shippori text-lg w-24 text-right shrink-0 text-ink">
              ฿{(product.price * quantity).toLocaleString()}
            </p>

            {/* Remove */}
            <button
              onClick={() => removeItem(product.id)}
              className="shrink-0 w-8 h-8 flex items-center justify-center transition-opacity hover:opacity-50 text-ink-muted"
              aria-label="ลบ"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Summary row */}
      <div className="mt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <button
          onClick={clearCart}
          className="text-xs  uppercase border-b pb-px transition-opacity hover:opacity-50 text-ink-muted border-[#6B6B6B]"
        >
          ล้างตะกร้า
        </button>

        <div className="flex flex-col items-end gap-4">
          <div className="flex items-center gap-8">
            <div className="text-right">
              <p className="text-xs tracking-widest uppercase mb-1 text-ink-muted">
                ค่าจัดส่ง
              </p>
              <p className="text-sm font-medium" style={{ color: "#4ADE80" }}>
                ฟรี
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs tracking-widest uppercase mb-1 text-ink-muted">
                ยอดรวม
              </p>
              <p className="font-shippori text-3xl text-ink">
                ฿{total.toLocaleString()}
              </p>
            </div>
          </div>

          <Link
            to="/checkout"
            className="px-10 py-3.5 text-xs tracking-widest uppercase transition-opacity hover:opacity-75 whitespace-nowrap bg-ink text-washi"
          >
            ชำระเงิน →
          </Link>
        </div>
      </div>
    </div>
  );
}
