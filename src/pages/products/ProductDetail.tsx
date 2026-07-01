import { useParams, useNavigate } from "react-router-dom";
import { useProduct } from "../../hooks/useProduct";
import LoadingPulse from "../../components/ui/LoadingPulse";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { product, loading, added, handleAddToCart } = useProduct(id);
  const navigate = useNavigate();

  if (loading) return <LoadingPulse />;

  if (!product) {
    return (
      <div className="py-32 text-center">
        <p className="font-shippori text-5xl mb-4 text-shizen-border">空</p>
        <p className="text-sm mb-8 text-ink-muted">ไม่พบสินค้าที่คุณต้องการ</p>
        <button
          onClick={() => navigate("/products")}
          className="text-xs tracking-widest uppercase px-8 py-3 transition-opacity hover:opacity-75 bg-ink text-washi"
        >
          ดูสินค้าทั้งหมด
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-xs  uppercase mb-10 transition-opacity hover:opacity-60 text-ink-muted"
      >
        <svg
          className="w-3 h-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        กลับ
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border border-shizen-border">
        {/* Image */}
        <div
          className="overflow-hidden border-r border-shizen-border"
          style={{ aspectRatio: "1/1" }}
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&h=900&fit=crop";
            }}
          />
        </div>

        {/* Info */}
        <div className="flex flex-col justify-between p-8 md:p-12 bg-washi">
          <div>
            <span className="text-xs tracking-widest uppercase font-medium text-primary">
              {product.category}
            </span>
            <h1 className="font-shippori text-3xl md:text-4xl mt-3 mb-5 leading-snug text-ink">
              {product.name}
            </h1>
            <div className="h-px mb-6 bg-shizen-border" />
            <p className="text-sm leading-7 mb-8 text-ink-muted">
              {product.description}
            </p>
            <div className="flex items-center gap-2 mb-8">
              <span
                className={`w-1.5 h-1.5 rounded-full ${product.stock > 0 ? "bg-[#4ADE80]" : "bg-[#F87171]"}`}
              />
              <span className="text-xs text-ink-muted">
                {product.stock > 0
                  ? `มีสินค้า ${product.stock} ชิ้น`
                  : "สินค้าหมด"}
              </span>
            </div>
          </div>

          <div>
            <p className="font-shippori text-4xl mb-8 text-ink">
              ฿{product.price.toLocaleString()}
            </p>
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`w-full py-3.5 text-xs tracking-widest uppercase flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed text-washi ${added ? "bg-primary" : "bg-ink"}`}
              onMouseEnter={(e) => {
                if (product.stock > 0 && !added)
                  e.currentTarget.style.background = "#2C2C2C";
              }}
              onMouseLeave={(e) => {
                if (!added) e.currentTarget.style.background = "var(--ink)";
              }}
            >
              {added ? (
                <>
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  เพิ่มแล้ว
                </>
              ) : product.stock === 0 ? (
                "สินค้าหมด"
              ) : (
                "เพิ่มลงตะกร้า"
              )}
            </button>
            <p className="mt-5 text-xs leading-5 text-ink-muted">
              * ราคารวม VAT 7% · จัดส่งฟรีทั่วประเทศ
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
