import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../../store/cartStore";

export default function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    removeItem,
    updateQuantity,
    totalPrice,
  } = useCartStore();

  useEffect(() => {
    document.body.style.overflow = isDrawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isDrawerOpen, closeDrawer]);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className={`fixed inset-0 z-40 bg-black/[0.35] backdrop-blur-sm transition-opacity duration-300 ${isDrawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-50 w-[380px] bg-washi flex flex-col transition-transform duration-[350ms] ease-[cubic-bezier(0.4,0,0.2,1)] border-l border-shizen-border ${isDrawerOpen ? "translate-x-0 shadow-[-12px_0_40px_rgba(0,0,0,0.08)]" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-white shrink-0 border-b border-shizen-border">
          <div>
            <p className="text-xs tracking-widest uppercase text-primary m-0 mb-0.5">
              買い物かご
            </p>
            <h2 className="font-shippori text-xl text-ink m-0">ตะกร้าสินค้า</h2>
          </div>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <span className="text-xs tracking-widest text-ink-muted">
                {items.reduce((s, i) => s + i.quantity, 0)} ชิ้น
              </span>
            )}
            <button
              onClick={closeDrawer}
              className="w-8 h-8 flex items-center justify-center bg-transparent text-ink-muted cursor-pointer transition-all duration-150 hover:bg-ink hover:text-washi border border-shizen-border"
              aria-label="ปิด"
            >
              <i className="ti ti-x" style={{ fontSize: 15 }} />
            </button>
          </div>
        </div>

        {/* Empty state */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-10">
            <p className="font-shippori text-5xl m-0 leading-none text-shizen-border">
              空
            </p>
            <p className="text-sm text-ink-muted m-0">ตะกร้าของคุณว่างเปล่า</p>
            <button
              onClick={closeDrawer}
              className="mt-2 text-xs tracking-widest uppercase px-6 py-2.5 bg-ink text-washi border-0 cursor-pointer transition-opacity hover:opacity-75"
            >
              เลือกสินค้า
            </button>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 overflow-y-auto py-2">
              {items.map(({ product, quantity }, idx) => (
                <div
                  key={product.id}
                  className={`flex gap-3.5 px-6 py-4${idx < items.length - 1 ? " border-b border-shizen-border" : ""}`}
                >
                  <Link
                    to={`/products/${product.id}`}
                    onClick={closeDrawer}
                    className="shrink-0"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-16 h-16 object-cover block"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=64&h=64&fit=crop";
                      }}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs  uppercase text-primary m-0 mb-[3px]">
                      {product.category}
                    </p>
                    <Link
                      to={`/products/${product.id}`}
                      onClick={closeDrawer}
                      className="no-underline"
                    >
                      <p className="font-shippori text-sm text-ink m-0 mb-2 leading-snug overflow-hidden text-ellipsis whitespace-nowrap">
                        {product.name}
                      </p>
                    </Link>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-shizen-border">
                        <button
                          onClick={() =>
                            updateQuantity(product.id, quantity - 1)
                          }
                          className="w-[26px] h-[26px] flex items-center justify-center bg-transparent border-0 cursor-pointer text-ink text-sm"
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-xs text-ink leading-[26px] border-l border-r border-shizen-border">
                          {quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(product.id, quantity + 1)
                          }
                          className="w-[26px] h-[26px] flex items-center justify-center bg-transparent border-0 cursor-pointer text-ink text-sm"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-shippori text-sm text-ink">
                          ฿{(product.price * quantity).toLocaleString()}
                        </span>
                        <button
                          onClick={() => removeItem(product.id)}
                          className="bg-transparent border-0 cursor-pointer text-ink-muted p-0 flex transition-colors duration-150 hover:text-[#993C1D]"
                          aria-label="ลบ"
                        >
                          <i className="ti ti-trash" style={{ fontSize: 14 }} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 pt-5 pb-7 shrink-0 bg-washi border-t border-shizen-border">
              <div className="flex flex-col gap-2 mb-4">
                <div className="flex justify-between text-xs text-ink-muted">
                  <span>ยอดรวม</span>
                  <span className="text-ink">
                    ฿{totalPrice().toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-ink-muted">
                  <span>ค่าจัดส่ง</span>
                  <span style={{ color: "#4ADE80" }}>ฟรี</span>
                </div>
              </div>
              <div className="h-px mb-4 bg-shizen-border" />
              <div className="flex justify-between items-baseline mb-5">
                <span className="text-xs tracking-widest uppercase text-ink-muted">
                  ยอดชำระ
                </span>
                <span className="font-shippori text-2xl text-primary">
                  ฿{totalPrice().toLocaleString()}
                </span>
              </div>
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="block text-center py-[13px] bg-ink text-washi no-underline text-xs tracking-widest uppercase transition-opacity hover:opacity-75"
              >
                ชำระเงิน →
              </Link>
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="block text-center mt-2.5 text-xs  uppercase text-ink-muted no-underline transition-colors duration-150 hover:text-ink"
              >
                ดูตะกร้าทั้งหมด
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}
