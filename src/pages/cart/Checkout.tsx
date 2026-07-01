import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCheckout } from "../../hooks/useCheckout";
import { useAddressManager } from "../../hooks/useAddressManager";
import AddressPickerModal from "../../components/address/AddressPickerModal";
import BaseInputField from "../../components/base/BaseInputField";
import { paymentApi, PaymentMethod } from "../../lib/api";
import { useFetch } from "../../lib/apiFetch";

export default function Checkout() {
  const {
    items,
    total,
    pageStep,
    loading,
    error,
    note,
    setNote,
    handleSubmit,
  } = useCheckout();
  const {
    addresses,
    loading: addrLoading,
    selectedId,
    setSelectedId,
    selectedAddr,
    add,
    edit,
    remove,
    setDefault,
  } = useAddressManager();

  const [showPicker, setShowPicker] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");

  const { data: paymentData, loading: paymentLoading } = useFetch(() =>
    paymentApi.getConfig(),
  );
  const activeMethods: PaymentMethod[] = (
    paymentData?.data?.methods ?? []
  ).filter((m) => m.isActive);

  useEffect(() => {
    if (activeMethods.length > 0 && !paymentMethod) {
      setPaymentMethod(activeMethods[0].type);
    }
  }, [activeMethods.length]);

  if (items.length === 0 && pageStep !== "success") {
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

  if (pageStep === "success") {
    return (
      <div className="py-32 text-center max-w-sm mx-auto">
        <div className="w-16 h-16 mx-auto mb-8 flex items-center justify-center border-2 border-primary">
          <svg
            className="w-7 h-7 text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <p className="text-xs tracking-widest uppercase mb-4 text-primary">
          ありがとう · Thank You
        </p>
        <h2 className="font-shippori text-3xl mb-4 text-ink">
          รับคำสั่งซื้อแล้ว
        </h2>
        <p className="text-sm leading-7 mb-10 text-ink-muted">
          เราจะจัดเตรียมและจัดส่งสินค้าให้คุณโดยเร็วที่สุด
          สามารถติดตามสถานะได้ที่หน้าคำสั่งซื้อ
        </p>
        <div className="flex flex-col gap-3">
          <Link
            to="/orders"
            className="px-8 py-3 text-xs tracking-widest uppercase text-center transition-opacity hover:opacity-75 bg-ink text-washi"
          >
            ดูคำสั่งซื้อ
          </Link>
          <Link
            to="/products"
            className="py-3 text-xs tracking-widest uppercase text-center text-ink-muted"
          >
            ช้อปต่อ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <p className="text-xs tracking-widest uppercase mb-3 text-primary">
            注文 · Checkout
          </p>
          <h1 className="font-shippori text-4xl text-ink">ชำระเงิน</h1>
          <div className="mt-4 h-px bg-shizen-border" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-0 border border-shizen-border">
          {/* Left: Shipping */}
          <form
            onSubmit={(e) => handleSubmit(e, selectedAddr, paymentMethod)}
            className="lg:col-span-3 p-8 md:p-10 border-r border-shizen-border"
          >
            <h2 className="text-xs tracking-widest uppercase mb-5 text-ink-muted">
              ที่อยู่จัดส่ง · Shipping Address
            </h2>

            {/* Compact address display — Shopee style */}
            <div
              className="mb-6 bg-white"
              style={{ border: "0.5px solid var(--border)" }}
            >
              {addrLoading ? (
                <div
                  style={{
                    padding: "16px 18px",
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                  }}
                >
                  <div
                    className="animate-pulse"
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: "var(--border)",
                      flexShrink: 0,
                    }}
                  />
                  <div
                    className="animate-pulse"
                    style={{
                      flex: 1,
                      height: 14,
                      background: "var(--border)",
                      borderRadius: 2,
                    }}
                  />
                </div>
              ) : selectedAddr ? (
                <div
                  style={{
                    padding: "14px 18px",
                    display: "flex",
                    gap: 12,
                    alignItems: "flex-start",
                  }}
                >
                  <i
                    className="ti ti-map-pin text-primary"
                    style={{ fontSize: 15, marginTop: 2, flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        marginBottom: 3,
                      }}
                    >
                      <span
                        className="bg-ink text-washi"
                        style={{
                          fontSize: 9,
                          letterSpacing: "0.12em",
                          textTransform: "uppercase",
                          padding: "2px 6px",
                        }}
                      >
                        {selectedAddr.label}
                      </span>
                      {selectedAddr.isDefault && (
                        <span
                          style={{
                            fontSize: 9,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            padding: "2px 6px",
                            background: "#FEF3C7",
                            color: "#92400E",
                          }}
                        >
                          ค่าเริ่มต้น
                        </span>
                      )}
                    </div>
                    <p
                      className="text-ink"
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        margin: "0 0 2px",
                      }}
                    >
                      {selectedAddr.name} · {selectedAddr.phone}
                    </p>
                    <p
                      className="text-ink-muted"
                      style={{ fontSize: 11, margin: 0, lineHeight: 1.55 }}
                    >
                      {selectedAddr.address}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPicker(true)}
                    className="text-ink border-shizen-border bg-transparent cursor-pointer"
                    style={{
                      fontSize: 10,
                      letterSpacing: "0.15em",
                      textTransform: "uppercase",
                      border: "0.5px solid var(--border)",
                      padding: "5px 12px",
                      flexShrink: 0,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "var(--bg)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "none")
                    }
                  >
                    เปลี่ยน
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => setShowPicker(true)}
                  className="cursor-pointer"
                  style={{
                    padding: "16px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "white")
                  }
                >
                  <i
                    className="ti ti-map-pin text-shizen-border"
                    style={{ fontSize: 14 }}
                  />
                  <span
                    className="text-ink-muted"
                    style={{ fontSize: 12, flex: 1 }}
                  >
                    เลือกที่อยู่จัดส่ง
                  </span>
                  <i
                    className="ti ti-chevron-right text-shizen-border"
                    style={{ fontSize: 12 }}
                  />
                </div>
              )}
            </div>

            {/* Payment method */}
            <div className="mb-6">
              <h2 className="text-xs tracking-widest uppercase mb-3 text-ink-muted">
                วิธีชำระเงิน · Payment Method
              </h2>
              <div style={{ border: "0.5px solid var(--border)" }}>
                {paymentLoading ? (
                  <div style={{ padding: "16px 18px" }}>
                    <div
                      className="animate-pulse bg-shizen-border"
                      style={{ height: 14, borderRadius: 2, width: "60%" }}
                    />
                  </div>
                ) : (
                  activeMethods.map((m) => {
                    const isChosen = paymentMethod === m.type;
                    return (
                      <div
                        key={m.type}
                        onClick={() => setPaymentMethod(m.type)}
                        className={`cursor-pointer ${isChosen ? "bg-[#FAFAF8]" : "bg-white"}`}
                        style={{
                          display: "flex",
                          gap: 12,
                          padding: "13px 16px",
                          borderBottom: "0.5px solid var(--border)",
                          borderLeft: `3px solid ${isChosen ? "var(--ink)" : "transparent"}`,
                        }}
                      >
                        <div
                          style={{
                            marginTop: 3,
                            flexShrink: 0,
                            width: 15,
                            height: 15,
                            borderRadius: "50%",
                            border: `1.5px solid ${isChosen ? "var(--ink)" : "var(--border)"}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {isChosen && (
                            <div
                              className="bg-ink"
                              style={{
                                width: 7,
                                height: 7,
                                borderRadius: "50%",
                              }}
                            />
                          )}
                        </div>
                        <div style={{ flex: 1 }}>
                          <p
                            className="text-ink"
                            style={{
                              fontSize: 12,
                              fontWeight: 500,
                              margin: "0 0 2px",
                            }}
                          >
                            {m.name}
                          </p>
                          {m.description && (
                            <p
                              className="text-ink-muted"
                              style={{ fontSize: 11, margin: 0 }}
                            >
                              {m.description}
                            </p>
                          )}
                          {isChosen && m.instructions && (
                            <p
                              className="text-primary"
                              style={{
                                fontSize: 10,
                                margin: "4px 0 0",
                                letterSpacing: "0.05em",
                              }}
                            >
                              {m.instructions}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Note */}
            <div className="mb-6">
              <BaseInputField
                field={{
                  key: "note",
                  label: "หมายเหตุสำหรับออเดอร์นี้",
                  placeholder: "ข้อมูลเพิ่มเติมสำหรับการจัดส่ง (ถ้ามี)",
                }}
                value={note}
                onChange={setNote}
              />
            </div>

            {error && (
              <div
                className="flex items-center gap-2 border text-sm px-4 py-3 mb-6"
                style={{
                  borderColor: "#FCA5A5",
                  background: "#FEF2F2",
                  color: "#DC2626",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !selectedAddr || !paymentMethod}
              className="w-full py-3.5 text-xs tracking-widest uppercase flex items-center justify-center gap-2 bg-ink text-washi border-0 cursor-pointer transition-opacity hover:opacity-75 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading && (
                <svg
                  className="animate-spin w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
              )}
              {loading
                ? "กำลังดำเนินการ..."
                : !paymentMethod
                  ? "กรุณาเลือกวิธีชำระเงิน"
                  : !selectedAddr
                    ? "กรุณาเลือกที่อยู่จัดส่ง"
                    : "ยืนยันคำสั่งซื้อ"}
            </button>
          </form>

          {/* Right: Order summary */}
          <div className="lg:col-span-2 p-8 md:p-10 bg-shizen-border">
            <h2 className="text-xs tracking-widest uppercase mb-8 text-primary">
              สรุปคำสั่งซื้อ · Summary
            </h2>

            <div className="space-y-5 mb-8">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-14 h-14 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=100&h=100&fit=crop";
                      }}
                    />
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center text-xs font-medium bg-primary text-ink">
                      {quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-snug truncate mb-1 text-ink">
                      {product.name}
                    </p>
                    <p className="text-xs text-ink-muted">{product.category}</p>
                  </div>
                  <p className="text-sm shrink-0 font-medium text-ink">
                    ฿{(product.price * quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            {selectedAddr && (
              <div
                className="mb-6 p-4 bg-white"
                style={{ border: "0.5px solid var(--border)" }}
              >
                <p className="text-xs  uppercase mb-2 text-primary">
                  จัดส่งไปที่
                </p>
                <p className="text-xs font-medium mb-0.5 text-ink">
                  {selectedAddr.name} · {selectedAddr.phone}
                </p>
                <p className="text-xs leading-5 text-ink-muted">
                  {selectedAddr.address}
                </p>
              </div>
            )}

            <div
              className="space-y-3 pt-6"
              style={{ borderTop: "1px solid #D4CFCA" }}
            >
              <div className="flex justify-between text-xs text-ink-muted">
                <span>ยอดรวมสินค้า</span>
                <span className="text-ink">฿{total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-ink-muted">
                <span>ค่าจัดส่ง</span>
                <span style={{ color: "#16A34A" }}>ฟรี</span>
              </div>
            </div>

            <div
              className="flex justify-between items-baseline mt-6 pt-6"
              style={{ borderTop: "1px solid #D4CFCA" }}
            >
              <span className="text-xs tracking-widest uppercase text-ink-muted">
                ยอดชำระ
              </span>
              <p className="font-shippori text-2xl text-ink">
                ฿{total.toLocaleString()}
              </p>
            </div>

            <p className="mt-8 text-xs leading-5 text-ink-muted">
              * ราคารวม VAT 7% แล้ว · จัดส่งภายใน 3–5 วันทำการ
            </p>
          </div>
        </div>
      </div>

      {showPicker && (
        <AddressPickerModal
          addresses={addresses}
          selectedId={selectedId}
          loading={addrLoading}
          onClose={() => setShowPicker(false)}
          onConfirm={(id) => {
            setSelectedId(id);
            setShowPicker(false);
          }}
          onAdd={add}
          onEdit={edit}
          onRemove={remove}
          onSetDefault={setDefault}
        />
      )}
    </>
  );
}
