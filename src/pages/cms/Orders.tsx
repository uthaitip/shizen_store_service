import { useState, useEffect, useCallback, useMemo } from "react";
import { apiFetchGet, apiFetchPatchNoId } from "../../lib/apiFetch";
import { useAuthStore } from "../../store/authStore";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "packing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface OrderItem {
  productId: string;
  name: string;
  image: string;
  qty: number;
  price: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  customer: { _id: string; name: string };
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  shippingAddress: { name: string; phone: string; address: string };
  tracking?: { provider: string; number: string };
  createdAt: string;
  updatedAt: string;
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; color: string; bg: string }
> = {
  pending: { label: "รอดำเนินการ", color: "#92400E", bg: "#FEF3C7" },
  confirmed: { label: "รับแล้ว", color: "#1E40AF", bg: "#DBEAFE" },
  packing: { label: "กำลังแพ็ค", color: "#6B21A8", bg: "#F3E8FF" },
  shipped: { label: "จัดส่งแล้ว", color: "#0F766E", bg: "#CCFBF1" },
  delivered: { label: "ส่งถึงแล้ว", color: "#166534", bg: "#DCFCE7" },
  cancelled: { label: "ยกเลิก", color: "#991B1B", bg: "#FEE2E2" },
};

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  pending: "confirmed",
  confirmed: "packing",
  packing: "shipped",
  shipped: "delivered",
  delivered: null,
  cancelled: null,
};

const LIFECYCLE: OrderStatus[] = [
  "pending",
  "confirmed",
  "packing",
  "shipped",
  "delivered",
];
const LIFECYCLE_LABELS: Record<string, string> = {
  pending: "รอ",
  confirmed: "รับแล้ว",
  packing: "แพ็ค",
  shipped: "จัดส่ง",
  delivered: "ถึงแล้ว",
};
const CARRIERS = ["Flash Express", "Kerry", "J&T", "ไปรษณีย์ไทย"];

const MOCK: Order[] = [
  {
    _id: "m1",
    orderNumber: "#1001",
    customer: { _id: "u1", name: "สมชาย ดี" },
    items: [
      {
        productId: "p1",
        name: "บอนไซสนเขียว",
        image:
          "https://images.unsplash.com/photo-1599598425947-5202edd56bdb?w=80&h=80&fit=crop",
        qty: 1,
        price: 3290,
      },
      {
        productId: "p3",
        name: "มอสบอลโคเกดามะ",
        image:
          "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=80&h=80&fit=crop",
        qty: 2,
        price: 890,
      },
    ],
    total: 5070,
    status: "delivered",
    shippingAddress: {
      name: "สมชาย ดี",
      phone: "081-234-5678",
      address: "123 ถ.สุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110",
    },
    tracking: { provider: "Flash Express", number: "TH123456789" },
    createdAt: "2025-05-10T09:00:00Z",
    updatedAt: "2025-05-12T14:00:00Z",
  },
  {
    _id: "m2",
    orderNumber: "#1002",
    customer: { _id: "u2", name: "มาลี แก้ว" },
    items: [
      {
        productId: "p4",
        name: "บอนไซเมเปิ้ลแดง",
        image:
          "https://images.unsplash.com/photo-1601758124096-4f98d88ee2a2?w=80&h=80&fit=crop",
        qty: 1,
        price: 5800,
      },
    ],
    total: 5800,
    status: "shipped",
    shippingAddress: {
      name: "มาลี แก้ว",
      phone: "088-765-4321",
      address: "45/7 ซ.อารีย์ แขวงสามเสนใน เขตพญาไท กรุงเทพฯ 10400",
    },
    tracking: { provider: "Kerry", number: "KE9876543210" },
    createdAt: "2025-06-01T14:30:00Z",
    updatedAt: "2025-06-02T10:00:00Z",
  },
  {
    _id: "m3",
    orderNumber: "#1003",
    customer: { _id: "u3", name: "วิชัย ใจดี" },
    items: [
      {
        productId: "p2",
        name: "สวนถาดหินขาว",
        image:
          "https://images.unsplash.com/photo-1545389336-cf090694435e?w=80&h=80&fit=crop",
        qty: 1,
        price: 1890,
      },
    ],
    total: 1890,
    status: "packing",
    shippingAddress: {
      name: "วิชัย ใจดี",
      phone: "089-900-1122",
      address: "200 ถ.เจริญกรุง บางรัก กรุงเทพฯ 10500",
    },
    createdAt: "2025-06-20T08:15:00Z",
    updatedAt: "2025-06-21T09:00:00Z",
  },
  {
    _id: "m4",
    orderNumber: "#1004",
    customer: { _id: "u4", name: "สุดา รักดี" },
    items: [
      {
        productId: "p6",
        name: "กระถางดินเผาญี่ปุ่น",
        image:
          "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=80&h=80&fit=crop",
        qty: 2,
        price: 750,
      },
      {
        productId: "p8",
        name: "กรรไกรตัดแต่งบอนไซ",
        image:
          "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=80&h=80&fit=crop",
        qty: 1,
        price: 1100,
      },
    ],
    total: 2600,
    status: "pending",
    shippingAddress: {
      name: "สุดา รักดี",
      phone: "087-654-3219",
      address: "78/3 ถ.ลาดพร้าว จอมพล จตุจักร กรุงเทพฯ 10900",
    },
    createdAt: "2025-06-24T10:00:00Z",
    updatedAt: "2025-06-24T10:00:00Z",
  },
  {
    _id: "m5",
    orderNumber: "#1005",
    customer: { _id: "u5", name: "ธนา ศรีสุข" },
    items: [
      {
        productId: "p9",
        name: "บอนไซจูนิเปอร์",
        image:
          "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=80&h=80&fit=crop",
        qty: 1,
        price: 2200,
      },
    ],
    total: 2200,
    status: "confirmed",
    shippingAddress: {
      name: "ธนา ศรีสุข",
      phone: "085-678-9012",
      address: "15 ถ.สีลม บางรัก กรุงเทพฯ 10500",
    },
    createdAt: "2025-06-23T15:30:00Z",
    updatedAt: "2025-06-23T16:00:00Z",
  },
  {
    _id: "m6",
    orderNumber: "#1006",
    customer: { _id: "u6", name: "พิมพ์ใจ วงศ์" },
    items: [
      {
        productId: "p4",
        name: "บอนไซเมเปิ้ลแดง",
        image:
          "https://images.unsplash.com/photo-1601758124096-4f98d88ee2a2?w=80&h=80&fit=crop",
        qty: 1,
        price: 5800,
      },
      {
        productId: "p3",
        name: "มอสบอลโคเกดามะ",
        image:
          "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=80&h=80&fit=crop",
        qty: 1,
        price: 890,
      },
    ],
    total: 6690,
    status: "cancelled",
    shippingAddress: {
      name: "พิมพ์ใจ วงศ์",
      phone: "082-345-6789",
      address: "320 ถ.รัชดาภิเษก ดินแดง กรุงเทพฯ 10400",
    },
    createdAt: "2025-06-22T11:00:00Z",
    updatedAt: "2025-06-22T13:00:00Z",
  },
  {
    _id: "m7",
    orderNumber: "#1007",
    customer: { _id: "u7", name: "อนันต์ ทองดี" },
    items: [
      {
        productId: "p14",
        name: "บอนไซโอลีฟ",
        image:
          "https://images.unsplash.com/photo-1601758124096-4f98d88ee2a2?w=80&h=80&fit=crop",
        qty: 1,
        price: 3800,
      },
    ],
    total: 3800,
    status: "delivered",
    shippingAddress: {
      name: "อนันต์ ทองดี",
      phone: "083-456-7890",
      address: "55 ถ.เพชรบุรี ราชเทวี กรุงเทพฯ 10400",
    },
    tracking: { provider: "J&T", number: "JT112233445" },
    createdAt: "2025-06-15T09:45:00Z",
    updatedAt: "2025-06-17T14:30:00Z",
  },
];

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const m = STATUS_META[status];
  return (
    <span
      className="text-xs tracking-widest px-[9px] py-[3px] whitespace-nowrap"
      style={{ background: m.bg, color: m.color }}
    >
      {m.label}
    </span>
  );
}

function ShippingModal({
  onClose,
  onConfirm,
  loading,
}: {
  onClose: () => void;
  onConfirm: (provider: string, number: string) => void;
  loading: boolean;
}) {
  const [provider, setProvider] = useState(CARRIERS[0]);
  const [trackNum, setTrackNum] = useState("");
  const valid = trackNum.trim().length > 0;

  return (
    <div
      className="fixed inset-0 bg-[rgba(20,18,16,0.55)] backdrop-blur-[3px] z-[300] flex items-center justify-center p-5"
      onClick={onClose}
    >
      <div
        className="w-[420px] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-[22px] pt-[18px] pb-[14px] border-b border-shizen-border flex justify-between items-center">
          <div>
            <p className="text-xs tracking-widest uppercase text-primary m-0 mb-[3px]">
              จัดส่งสินค้า
            </p>
            <p className="font-shippori text-sm text-ink m-0">
              กรอกข้อมูลการจัดส่ง
            </p>
          </div>
          <button
            onClick={onClose}
            className="bg-transparent border-none cursor-pointer text-ink-muted text-lg leading-none p-1"
          >
            <i className="ti ti-x" />
          </button>
        </div>

        <div className="px-[22px] py-5">
          <div className="mb-[14px]">
            <label className="block text-xs tracking-widest uppercase text-ink-muted mb-1">
              บริษัทขนส่ง
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full px-[10px] py-[7px] text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none rounded-none cursor-pointer box-border"
            >
              {CARRIERS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs tracking-widest uppercase text-ink-muted mb-1">
              Tracking Number
            </label>
            <input
              value={trackNum}
              onChange={(e) => setTrackNum(e.target.value)}
              placeholder="เช่น TH1234567890"
              className="w-full px-[10px] py-[7px] text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none rounded-none box-border"
              autoFocus
            />
          </div>
        </div>

        <div className="px-[22px] py-3 border-t border-shizen-border flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="bg-transparent border-[0.5px] border-shizen-border px-[18px] py-2 text-xs cursor-pointer text-ink-muted"
          >
            ยกเลิก
          </button>
          <button
            disabled={!valid || loading}
            onClick={() => valid && onConfirm(provider, trackNum.trim())}
            className={`flex items-center gap-[6px] border-none px-[22px] py-2 text-xs tracking-widest text-white ${valid && !loading ? "bg-ink cursor-pointer" : "bg-[#CCC] cursor-default"}`}
          >
            <i className="ti ti-truck text-sm" />
            {loading ? "กำลังบันทึก…" : "ยืนยันการจัดส่ง"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface DrawerProps {
  order: Order;
  onClose: () => void;
  onStatusUpdate: (
    id: string,
    status: OrderStatus,
    tracking?: { provider: string; number: string },
  ) => Promise<void>;
  actionLoading: boolean;
  onOpenShipping: () => void;
}

async function downloadLabel(order: Order, token: string | null) {
  const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
  const res = await fetch(`${baseUrl}/cms/orders/${order._id}/label`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error("PDF generation failed");
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `label-${order.orderNumber.replace("#", "")}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

function OrderDrawer({
  order,
  onClose,
  onStatusUpdate,
  actionLoading,
  onOpenShipping,
}: DrawerProps) {
  const next = NEXT_STATUS[order.status];
  const isCancellable =
    order.status === "pending" || order.status === "confirmed";
  const lifecycleIdx = LIFECYCLE.indexOf(order.status);
  const token = useAuthStore.getState().token;
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleDownloadLabel = async () => {
    setPdfLoading(true);
    try {
      await downloadLabel(order, token);
    } catch {
      /* silently ignore — PDF service may not be running */
    } finally {
      setPdfLoading(false);
    }
  };

  const ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
    confirmed: "รับออเดอร์",
    packing: "เริ่มแพ็คสินค้า",
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-[rgba(20,18,16,0.28)] z-[100]"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 w-[440px] h-screen bg-white z-[101] flex flex-col shadow-[-8px_0_48px_rgba(0,0,0,0.14)] [animation:slideIn_0.22s_ease-out]">
        {/* Header */}
        <div className="px-[22px] pt-[18px] pb-[14px] border-b border-shizen-border shrink-0">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs tracking-widest uppercase text-primary m-0 mb-[3px]">
                ออเดอร์
              </p>
              <h2 className="font-shippori text-xl text-ink m-0 mb-1">
                {order.orderNumber}
              </h2>
              <p className="text-xs text-ink-muted m-0">
                {fmtDate(order.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={order.status} />
              <button
                onClick={handleDownloadLabel}
                disabled={pdfLoading}
                title="ดาวน์โหลดใบแปะหน้า"
                className={`flex items-center gap-[5px] bg-washi border-[0.5px] border-shizen-border px-[10px] py-[5px] text-xs text-ink hover:bg-[#EEEAE4] ${pdfLoading ? "cursor-default" : "cursor-pointer"}`}
              >
                <i
                  className={`ti ${pdfLoading ? "ti-loader-2" : "ti-printer"} text-sm ${pdfLoading ? "animate-spin" : ""}`}
                />
                {pdfLoading ? "กำลังสร้าง…" : "ใบแปะหน้า"}
              </button>
              <button
                onClick={onClose}
                className="bg-transparent border-none cursor-pointer text-ink-muted text-lg leading-none p-1 -mt-1"
              >
                <i className="ti ti-x" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          {/* Items */}
          <div className="px-[22px] py-4 border-b border-shizen-border">
            <p className="text-xs  uppercase text-ink-muted m-0 mb-[14px]">
              รายการสินค้า
            </p>
            <div className="flex flex-col gap-3">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-11 h-11 shrink-0 overflow-hidden border-[0.5px] border-shizen-border">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-washi flex items-center justify-center">
                        <i className="ti ti-photo-off text-sm text-shizen-border" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-ink m-0 mb-[2px] overflow-hidden text-ellipsis whitespace-nowrap">
                      {item.name}
                    </p>
                    <p className="text-xs text-ink-muted m-0">
                      {item.qty} ชิ้น × ฿{item.price.toLocaleString()}
                    </p>
                  </div>
                  <p className="font-shippori text-sm text-ink m-0 shrink-0">
                    ฿{(item.qty * item.price).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
            <div className="border-t border-shizen-border mt-[14px] pt-3 flex justify-between items-baseline">
              <span className="text-xs text-ink-muted">ยอดรวมทั้งหมด</span>
              <span className="font-shippori text-base text-ink font-semibold">
                ฿{order.total.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Shipping address */}
          <div className="px-[22px] py-4 border-b border-shizen-border">
            <p className="text-xs  uppercase text-ink-muted m-0 mb-[14px]">
              ข้อมูลจัดส่ง
            </p>
            <div className="flex flex-col gap-2">
              <div className="flex gap-[10px] items-start">
                <i className="ti ti-user text-xs text-primary mt-[1px] shrink-0" />
                <span className="text-xs text-ink font-medium">
                  {order.shippingAddress.name}
                </span>
              </div>
              <div className="flex gap-[10px] items-start">
                <i className="ti ti-phone text-xs text-primary mt-[1px] shrink-0" />
                <span className="text-xs text-ink-muted">
                  {order.shippingAddress.phone}
                </span>
              </div>
              <div className="flex gap-[10px] items-start">
                <i className="ti ti-map-pin text-xs text-primary mt-[2px] shrink-0" />
                <span className="text-xs text-ink-muted leading-[1.65]">
                  {order.shippingAddress.address}
                </span>
              </div>
            </div>
          </div>

          {/* Status stepper */}
          <div className="px-[22px] py-4 border-b border-shizen-border">
            <p className="text-xs  uppercase text-ink-muted m-0 mb-[18px]">
              สถานะออเดอร์
            </p>
            {order.status === "cancelled" ? (
              <div className="flex items-center gap-[10px] px-[14px] py-[11px] bg-[#FEE2E2] border-[0.5px] border-[#FECACA]">
                <i className="ti ti-ban text-sm text-[#991B1B]" />
                <span className="text-xs text-[#991B1B]">
                  ออเดอร์นี้ถูกยกเลิกแล้ว
                </span>
              </div>
            ) : (
              <div className="flex items-center">
                {LIFECYCLE.map((step, i) => {
                  const isReached = lifecycleIdx >= i;
                  const isCurrent = lifecycleIdx === i;
                  return (
                    <div
                      key={step}
                      className={`flex items-center ${i < LIFECYCLE.length - 1 ? "flex-1" : ""}`}
                    >
                      <div className="flex flex-col items-center gap-[5px]">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                            isCurrent
                              ? "bg-ink shadow-[0_0_0_3px_rgba(26,26,26,0.1)]"
                              : isReached
                                ? "bg-primary"
                                : "bg-white border-[1.5px] border-shizen-border"
                          }`}
                        >
                          {isReached ? (
                            <i className="ti ti-check text-xs text-white" />
                          ) : (
                            <div className="w-[6px] h-[6px] rounded-full bg-shizen-border" />
                          )}
                        </div>
                        <span
                          className={`text-xs tracking-wider whitespace-nowrap ${isReached ? "text-ink" : "text-ink-muted"}`}
                        >
                          {LIFECYCLE_LABELS[step]}
                        </span>
                      </div>
                      {i < LIFECYCLE.length - 1 && (
                        <div
                          className="flex-1 h-[1.5px] mx-[3px] mb-[18px]"
                          style={{
                            background:
                              lifecycleIdx > i
                                ? "var(--gold)"
                                : "var(--border)",
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tracking info */}
          {order.tracking && (
            <div className="px-[22px] py-4 border-b border-shizen-border">
              <p className="text-xs  uppercase text-ink-muted m-0 mb-3">
                ข้อมูลการขนส่ง
              </p>
              <div className="flex gap-[14px] px-4 py-3 bg-washi border-[0.5px] border-shizen-border">
                <i className="ti ti-truck text-lg text-primary shrink-0 mt-[1px]" />
                <div>
                  <p className="text-xs text-ink m-0 mb-[3px] font-medium">
                    {order.tracking.provider}
                  </p>
                  <p className="text-xs text-ink-muted m-0 font-mono tracking-widest">
                    {order.tracking.number}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="px-[22px] py-4">
            <p className="text-xs  uppercase text-ink-muted m-0 mb-3">
              การดำเนินการ
            </p>

            {order.status === "delivered" && (
              <div className="flex items-center gap-[10px] px-4 py-3 bg-[#DCFCE7] border-[0.5px] border-[#A7F3D0]">
                <i className="ti ti-check text-sm text-[#166534]" />
                <span className="text-xs text-[#166534] font-medium">
                  ส่งถึงลูกค้าเรียบร้อยแล้ว
                </span>
              </div>
            )}

            {order.status === "cancelled" && (
              <div className="flex items-center gap-[10px] px-4 py-3 bg-[#FEE2E2] border-[0.5px] border-[#FECACA]">
                <i className="ti ti-ban text-sm text-[#991B1B]" />
                <span className="text-xs text-[#991B1B] font-medium">
                  ออเดอร์ถูกยกเลิกแล้ว
                </span>
              </div>
            )}

            {order.status === "shipped" && (
              <div className="text-xs text-ink-muted leading-[1.65] px-4 py-3 bg-washi border-[0.5px] border-shizen-border">
                <i className="ti ti-clock text-sm mr-[6px] text-primary" />
                รอลูกค้ายืนยันว่าได้รับสินค้าแล้ว
              </div>
            )}

            {/* Advance buttons */}
            {next && next !== "delivered" && (
              <div className="flex flex-col gap-2">
                {next === "shipped" ? (
                  <button
                    disabled={actionLoading}
                    onClick={onOpenShipping}
                    className={`flex items-center justify-center gap-[7px] border-none px-5 py-3 text-xs tracking-widest text-white w-full ${actionLoading ? "bg-[#CCC] cursor-default" : "bg-ink cursor-pointer"}`}
                  >
                    <i className="ti ti-truck text-sm" />
                    {actionLoading
                      ? "กำลังบันทึก…"
                      : "จัดส่งแล้ว — กรอกข้อมูลขนส่ง"}
                  </button>
                ) : (
                  <button
                    disabled={actionLoading}
                    onClick={() => onStatusUpdate(order._id, next)}
                    className={`flex items-center justify-center gap-[7px] border-none px-5 py-3 text-xs tracking-widest text-white w-full ${actionLoading ? "bg-[#CCC] cursor-default" : "bg-ink cursor-pointer"}`}
                  >
                    <i className="ti ti-package text-sm" />
                    {actionLoading
                      ? "กำลังบันทึก…"
                      : (ACTION_LABEL[next] ?? next)}
                  </button>
                )}

                {isCancellable && (
                  <button
                    disabled={actionLoading}
                    onClick={() => onStatusUpdate(order._id, "cancelled")}
                    className={`flex items-center justify-center gap-[7px] bg-transparent text-[#993C1D] border-[0.5px] border-[#EDCCC4] px-5 py-[10px] text-xs w-full hover:bg-[#FDF2F0] ${actionLoading ? "cursor-default" : "cursor-pointer"}`}
                  >
                    <i className="ti ti-ban text-sm" />
                    ยกเลิกออเดอร์
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

type TabKey = OrderStatus | "all";

const TAB_LIST: { key: TabKey; label: string }[] = [
  { key: "all", label: "ทั้งหมด" },
  { key: "pending", label: "รอดำเนินการ" },
  { key: "confirmed", label: "รับแล้ว" },
  { key: "packing", label: "กำลังแพ็ค" },
  { key: "shipped", label: "จัดส่งแล้ว" },
  { key: "delivered", label: "ส่งถึงแล้ว" },
  { key: "cancelled", label: "ยกเลิก" },
];

export default function CmsOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showShippingModal, setShowShippingModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<
    "all" | "today" | "week" | "month"
  >("all");
  const [sortBy, setSortBy] = useState<"createdAt" | "total">("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    apiFetchGet<{ data: Order[] }>("/cms/orders", {
      sort: "createdAt",
      dir: "desc",
    })
      .then((res) => setOrders(res?.data?.length ? res.data : MOCK))
      .catch(() => setOrders(MOCK))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusUpdate = useCallback(
    async (
      id: string,
      status: OrderStatus,
      tracking?: { provider: string; number: string },
    ) => {
      setActionLoading(true);
      const apply = (prev: Order[]) =>
        prev.map((o) =>
          o._id === id
            ? { ...o, status, ...(tracking ? { tracking } : {}) }
            : o,
        );

      try {
        await apiFetchPatchNoId<{ data: Order }>(`/cms/orders/${id}/status`, {
          status,
          ...(tracking ? { tracking } : {}),
        });
      } catch {
        /* fall through — still update locally for demo */
      }

      setOrders(apply);
      setSelectedOrder((prev) => (prev?._id === id ? apply([prev])[0] : prev));
      setActionLoading(false);
      setShowShippingModal(false);
    },
    [],
  );

  const toggleSort = (col: "createdAt" | "total") => {
    if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  const counts = useMemo(() => {
    const c = {
      all: orders.length,
      pending: 0,
      confirmed: 0,
      packing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    orders.forEach((o) => {
      c[o.status]++;
    });
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    const now = new Date();
    return orders
      .filter((o) => {
        if (activeTab !== "all" && o.status !== activeTab) return false;
        if (search) {
          const q = search.toLowerCase();
          if (
            !o.orderNumber.toLowerCase().includes(q) &&
            !o.customer.name.toLowerCase().includes(q)
          )
            return false;
        }
        if (dateFilter !== "all") {
          const d = new Date(o.createdAt);
          if (dateFilter === "today" && d.toDateString() !== now.toDateString())
            return false;
          if (dateFilter === "week") {
            const cut = new Date(now);
            cut.setDate(now.getDate() - 7);
            if (d < cut) return false;
          }
          if (dateFilter === "month") {
            const cut = new Date(now);
            cut.setMonth(now.getMonth() - 1);
            if (d < cut) return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const va =
          sortBy === "total" ? a.total : new Date(a.createdAt).getTime();
        const vb =
          sortBy === "total" ? b.total : new Date(b.createdAt).getTime();
        return sortDir === "asc" ? va - vb : vb - va;
      });
  }, [orders, activeTab, search, dateFilter, sortBy, sortDir]);

  const SortIndicator = ({ col }: { col: "createdAt" | "total" }) =>
    sortBy === col ? (
      <i
        className={`ti ti-chevron-${sortDir === "asc" ? "up" : "down"} text-xs ml-[3px]`}
      />
    ) : (
      <span className="text-xs ml-[3px] text-shizen-border align-middle">
        ⇅
      </span>
    );

  const hasFilters = search || activeTab !== "all" || dateFilter !== "all";

  return (
    <div className="min-h-screen bg-washi">
      {/* Header */}
      <div className="px-8 pt-6 pb-0 border-b border-shizen-border bg-white">
        <p className="text-xs tracking-widest uppercase text-primary m-0 mb-[5px]">
          CMS · ORDERS
        </p>
        <div className="flex items-baseline gap-3 mb-5">
          <h1 className="font-shippori text-2xl text-ink m-0">
            ออเดอร์ทั้งหมด
          </h1>
          <span className="text-xs text-ink-muted">
            {orders.length} รายการ
          </span>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto">
          {TAB_LIST.map(({ key, label }) => {
            const active = activeTab === key;
            const count = counts[key as keyof typeof counts];
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-[6px] px-[14px] py-[9px] text-xs bg-transparent border-none whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                  active
                    ? "border-b-2 border-ink text-ink font-medium"
                    : "border-b-2 border-transparent text-ink-muted font-normal"
                }`}
              >
                {label}
                <span
                  className={`text-xs px-[6px] py-[1px] rounded-[10px] leading-4 min-w-[20px] text-center ${
                    active
                      ? "bg-ink text-white"
                      : "bg-shizen-border text-ink-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="px-8 py-5">
        {/* Search + filter row */}
        <div className="flex gap-[10px] mb-4 items-center flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-[340px]">
            <i className="ti ti-search absolute left-[10px] top-1/2 -translate-y-1/2 text-sm text-ink-muted pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาออเดอร์ # หรือชื่อลูกค้า"
              className="w-full pl-8 pr-[10px] py-[7px] text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none rounded-none box-border"
            />
          </div>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
            className="px-[10px] py-[7px] text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none rounded-none cursor-pointer"
          >
            <option value="all">วันที่ · ทั้งหมด</option>
            <option value="today">วันนี้</option>
            <option value="week">7 วันที่ผ่านมา</option>
            <option value="month">30 วันที่ผ่านมา</option>
          </select>

          {hasFilters && (
            <button
              onClick={() => {
                setSearch("");
                setActiveTab("all");
                setDateFilter("all");
              }}
              className="flex items-center gap-[5px] bg-transparent border-[0.5px] border-shizen-border px-3 py-[7px] text-xs cursor-pointer text-ink-muted whitespace-nowrap"
            >
              <i className="ti ti-x text-xs" />
              ล้างตัวกรอง
            </button>
          )}
        </div>

        {/* Table */}
        <div className="border-[0.5px] border-shizen-border bg-white">
          {loading ? (
            <div className="px-6 py-[60px] text-center text-ink-muted">
              <i className="ti ti-loader-2 text-3xl block mb-[10px] animate-spin" />
              <p className="text-xs m-0">กำลังโหลด…</p>
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-washi border-b border-shizen-border">
                  {[
                    { label: "ออเดอร์ #" },
                    { label: "ลูกค้า" },
                    { label: "วันที่", col: "createdAt" as const },
                    { label: "รายการ" },
                    { label: "ยอดรวม", col: "total" as const },
                    { label: "สถานะ" },
                  ].map(({ label, col }) => (
                    <th
                      key={label}
                      onClick={col ? () => toggleSort(col) : undefined}
                      className={`px-4 py-[10px] text-xs tracking-widest uppercase text-ink-muted font-medium text-left whitespace-nowrap select-none ${col ? "cursor-pointer" : "cursor-default"}`}
                    >
                      {label}
                      {col && <SortIndicator col={col} />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-[52px] text-center">
                      <i className="ti ti-package text-3xl text-shizen-border block mb-[10px]" />
                      <p className="text-xs text-ink-muted m-0">
                        ไม่พบออเดอร์
                      </p>
                      {hasFilters && (
                        <p className="text-xs text-shizen-border m-0 mt-1">
                          ลองล้างตัวกรองหรือค้นหาใหม่
                        </p>
                      )}
                    </td>
                  </tr>
                ) : (
                  filtered.map((order, i) => (
                    <tr
                      key={order._id}
                      onClick={() => setSelectedOrder(order)}
                      className={`cursor-pointer bg-white transition-colors duration-100 hover:bg-[#FAFAF7] ${i < filtered.length - 1 ? "border-b border-shizen-border" : ""}`}
                    >
                      <td className="px-4 py-[13px] font-mono text-sm text-ink font-semibold tracking-wide">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-[13px] text-xs text-ink font-medium">
                        {order.customer.name}
                      </td>
                      <td className="px-4 py-[13px] text-xs text-ink-muted whitespace-nowrap">
                        {fmtDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-[13px] text-xs text-ink-muted">
                        {order.items.reduce((s, it) => s + it.qty, 0)} ชิ้น
                      </td>
                      <td className="px-4 py-[13px] font-shippori text-sm text-ink">
                        ฿{order.total.toLocaleString()}
                      </td>
                      <td className="px-4 py-[13px]">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {filtered.length > 0 && (
          <p className="text-xs text-ink-muted m-0 mt-[10px] tracking-wider">
            แสดง {filtered.length} จาก {orders.length} รายการ
          </p>
        )}
      </div>

      {/* Order Drawer */}
      {selectedOrder && (
        <OrderDrawer
          order={selectedOrder}
          onClose={() => {
            setSelectedOrder(null);
            setShowShippingModal(false);
          }}
          onStatusUpdate={handleStatusUpdate}
          actionLoading={actionLoading}
          onOpenShipping={() => setShowShippingModal(true)}
        />
      )}

      {/* Shipping Modal */}
      {showShippingModal && selectedOrder && (
        <ShippingModal
          onClose={() => setShowShippingModal(false)}
          onConfirm={(provider, number) =>
            handleStatusUpdate(selectedOrder._id, "shipped", {
              provider,
              number,
            })
          }
          loading={actionLoading}
        />
      )}

      <style>{`
        @keyframes spin    { from { transform: rotate(0deg)       } to { transform: rotate(360deg)     } }
        @keyframes slideIn { from { transform: translateX(100%)   } to { transform: translateX(0)      } }
      `}</style>
    </div>
  );
}
