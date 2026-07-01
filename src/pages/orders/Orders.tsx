import { useState } from "react";
import { Link } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import LoadingPulse from "../../components/ui/LoadingPulse";
import { ordersApi } from "../../lib/api";
import { Order } from "../../types";

const STATUS: Record<
  Order["status"],
  { label: string; color: string; bg: string }
> = {
  pending: { label: "รอดำเนินการ", color: "#92400E", bg: "#FEF3C7" },
  confirmed: { label: "รับแล้ว", color: "#1E40AF", bg: "#DBEAFE" },
  packing: { label: "กำลังแพ็ค", color: "#6B21A8", bg: "#F3E8FF" },
  shipped: { label: "จัดส่งแล้ว", color: "#0F766E", bg: "#CCFBF1" },
  delivered: { label: "ส่งถึงแล้ว", color: "#166534", bg: "#DCFCE7" },
  cancelled: { label: "ยกเลิก", color: "#991B1B", bg: "#FEE2E2" },
};

const STEPS: Order["status"][] = [
  "pending",
  "confirmed",
  "packing",
  "shipped",
  "delivered",
];

function TrackingModal({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  const currentIdx = STEPS.indexOf(order.status);
  const isCancelled = order.status === "cancelled";

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[200] bg-ink/40 backdrop-blur-sm"
      />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[201] w-[480px] max-w-[calc(100vw-32px)] bg-white border border-shizen-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-shizen-border">
          <div>
            <p className="text-xs  uppercase text-ink-muted mb-0.5">
              ติดตามพัสดุ
            </p>
            <p className="font-shippori text-base text-ink">
              {order.orderNumber}
            </p>
          </div>
          <button
            onClick={onClose}
            className="bg-transparent border-none cursor-pointer text-ink-muted hover:text-ink p-1"
          >
            <i className="ti ti-x text-base" />
          </button>
        </div>

        <div className="p-6">
          {/* Tracking number */}
          {order.tracking?.number && (
            <div className="mb-6 p-4 bg-washi border border-shizen-border flex items-center gap-3">
              <i className="ti ti-truck text-lg text-primary" />
              <div>
                {order.tracking.provider && (
                  <p className="text-xs tracking-widest uppercase text-ink-muted mb-0.5">
                    {order.tracking.provider}
                  </p>
                )}
                <p className="text-base font-medium font-mono text-ink">
                  {order.tracking.number}
                </p>
              </div>
            </div>
          )}

          {/* Steps */}
          {isCancelled ? (
            <div className="flex items-center gap-3 py-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#FEE2E2]">
                <i className="ti ti-x text-sm text-[#991B1B]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#991B1B]">
                  ยกเลิกคำสั่งซื้อแล้ว
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  คำสั่งซื้อนี้ถูกยกเลิก
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-0">
              {STEPS.map((step, idx) => {
                const isReached = idx <= currentIdx;
                const isCurrent = idx === currentIdx;
                const label = STATUS[step].label;
                const icons: Record<string, string> = {
                  pending: "ti-clock",
                  confirmed: "ti-circle-check",
                  packing: "ti-package",
                  shipped: "ti-truck",
                  delivered: "ti-home-check",
                };
                return (
                  <div key={step} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          isCurrent
                            ? "bg-ink"
                            : isReached
                              ? "bg-primary"
                              : "bg-white border border-shizen-border"
                        }`}
                      >
                        <i
                          className={`ti ${icons[step]} text-sm ${isReached ? "text-white" : "text-ink-muted"}`}
                        />
                      </div>
                      {idx < STEPS.length - 1 && (
                        <div
                          className={`w-px flex-1 min-h-[28px] ${isReached && idx < currentIdx ? "bg-primary" : "bg-shizen-border"}`}
                        />
                      )}
                    </div>
                    <div className="pb-5">
                      <p
                        className={`text-sm font-medium ${isCurrent ? "text-ink" : isReached ? "text-primary" : "text-ink-muted"}`}
                      >
                        {label}
                      </p>
                      {isCurrent && (
                        <p className="text-xs text-ink-muted mt-0.5">
                          สถานะปัจจุบัน
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function Orders() {
  const { orders, loading, setOrders } = useOrders();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);

  const handleCancel = async (id: string) => {
    setCancelling(true);
    try {
      const res = await ordersApi.cancel(id);
      const updated: Order = (res as { data: Order }).data ?? res;
      setOrders((prev) => prev.map((o) => (o._id === id ? updated : o)));
      setConfirmId(null);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingPulse />;

  if (orders.length === 0) {
    return (
      <div className="py-32 text-center">
        <p className="font-shippori text-5xl mb-4 text-shizen-border">空</p>
        <p className="text-sm mb-8 text-ink-muted">ยังไม่มีคำสั่งซื้อ</p>
        <Link
          to="/products"
          className="text-xs tracking-widest uppercase px-8 py-3 transition-opacity hover:opacity-75 bg-ink text-washi"
        >
          เลือกสินค้า
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-10">
        <p className="text-xs tracking-widest uppercase mb-3 text-primary">
          注文履歴 · Order History
        </p>
        <div className="flex items-end justify-between gap-4">
          <h1 className="font-shippori text-4xl text-ink">คำสั่งซื้อของฉัน</h1>
          <span className="text-sm pb-1 text-ink-muted">
            {orders.length} รายการ
          </span>
        </div>
        <div className="mt-4 h-px bg-shizen-border" />
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const st = STATUS[order.status];
          const itemCount = order.items.reduce((s, i) => s + i.qty, 0);
          const date = new Date(order.createdAt).toLocaleDateString("th-TH", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });
          const canTrack =
            order.status !== "pending" && order.status !== "cancelled";

          return (
            <div key={order._id} className="border border-shizen-border">
              <div className="flex items-center justify-between px-6 py-4 gap-4 flex-wrap border-b border-shizen-border bg-washi">
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-xs  uppercase mb-0.5 text-ink-muted">
                      หมายเลขคำสั่งซื้อ
                    </p>
                    <p className="font-shippori text-base text-ink">
                      {order.orderNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs  uppercase mb-0.5 text-ink-muted">
                      วันที่สั่งซื้อ
                    </p>
                    <p className="text-sm text-ink">{date}</p>
                  </div>
                  <div>
                    <p className="text-xs  uppercase mb-0.5 text-ink-muted">
                      จำนวน
                    </p>
                    <p className="text-sm text-ink">{itemCount} ชิ้น</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <span
                    className="px-3 py-1 text-xs tracking-widest uppercase font-medium"
                    style={{ background: st.bg, color: st.color }}
                  >
                    {st.label}
                  </span>
                  <p className="font-shippori text-xl text-primary">
                    ฿{order.total.toLocaleString()}
                  </p>

                  {canTrack && (
                    <button
                      onClick={() => setTrackingOrder(order)}
                      className="text-xs tracking-widest uppercase px-3 py-1 bg-transparent border border-shizen-border text-ink-muted cursor-pointer hover:border-ink hover:text-ink transition-colors flex items-center gap-1.5"
                    >
                      <i className="ti ti-truck text-xs" />
                      ติดตามพัสดุ
                    </button>
                  )}

                  {order.status === "pending" &&
                    (confirmId === order._id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-ink-muted">
                          ยืนยันยกเลิก?
                        </span>
                        <button
                          onClick={() => handleCancel(order._id)}
                          disabled={cancelling}
                          className="text-xs tracking-widest uppercase px-3 py-1 bg-[#991B1B] text-white border-none cursor-pointer disabled:opacity-50"
                        >
                          {cancelling ? "..." : "ยืนยัน"}
                        </button>
                        <button
                          onClick={() => setConfirmId(null)}
                          disabled={cancelling}
                          className="text-xs tracking-widest uppercase px-3 py-1 bg-transparent border border-shizen-border text-ink-muted cursor-pointer disabled:opacity-50"
                        >
                          ไม่
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmId(order._id)}
                        className="text-xs tracking-widest uppercase px-3 py-1 bg-transparent border border-shizen-border text-ink-muted cursor-pointer hover:border-[#991B1B] hover:text-[#991B1B] transition-colors"
                      >
                        ยกเลิก
                      </button>
                    ))}
                </div>
              </div>

              <div className="px-6 py-5 flex flex-wrap gap-4">
                {order.items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=48&h=48&fit=crop";
                        }}
                      />
                      <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center text-xs font-medium bg-primary text-ink">
                        {item.qty}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-medium leading-snug text-ink">
                        {item.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        ฿{(item.price * item.qty).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {trackingOrder && (
        <TrackingModal
          order={trackingOrder}
          onClose={() => setTrackingOrder(null)}
        />
      )}
    </div>
  );
}
