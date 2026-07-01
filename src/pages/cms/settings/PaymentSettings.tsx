import { useState, useEffect } from "react";
import { paymentApi, PaymentMethod } from "../../../lib/api";
import { useFetch } from "../../../lib/apiFetch";

const TYPE_OPTIONS: { value: PaymentMethod["type"]; label: string }[] = [
  { value: "cod", label: "ชำระเงินปลายทาง (COD)" },
  { value: "bank_transfer", label: "โอนเงินธนาคาร" },
  { value: "promptpay", label: "พร้อมเพย์" },
  { value: "other", label: "อื่นๆ" },
];

const EMPTY_METHOD: PaymentMethod = {
  name: "",
  type: "other",
  description: "",
  instructions: "",
  isActive: true,
};

const fieldInputCls =
  "w-full border-[0.5px] border-shizen-border px-[10px] py-[6px] text-xs bg-white text-ink outline-none box-border";
const fieldLabelCls = "block text-xs  uppercase text-ink-muted mb-1";

export default function PaymentSettings() {
  const {
    data,
    loading: fetching,
    refetch,
  } = useFetch(() => paymentApi.getConfig());
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data?.data?.methods) setMethods(data.data.methods);
  }, [data]);

  const toggleActive = (idx: number) => {
    setMethods((ms) =>
      ms.map((m, i) => (i === idx ? { ...m, isActive: !m.isActive } : m)),
    );
    setSaved(false);
  };

  const updateField = (
    idx: number,
    field: keyof PaymentMethod,
    value: string,
  ) => {
    setMethods((ms) =>
      ms.map((m, i) => (i === idx ? { ...m, [field]: value } : m)),
    );
    setSaved(false);
  };

  const addMethod = () => {
    setMethods((ms) => [...ms, { ...EMPTY_METHOD }]);
    setSaved(false);
  };

  const removeMethod = (idx: number) => {
    setMethods((ms) => ms.filter((_, i) => i !== idx));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await paymentApi.updateConfig({ methods });
      setSaved(true);
      refetch();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-10 py-8 max-w-[760px]">
      {/* Header */}
      <div className="mb-7">
        <p className="text-xs tracking-widest uppercase text-primary mb-1">
          支払い · Payment
        </p>
        <div className="flex items-end justify-between gap-3">
          <h1 className="font-shippori text-3xl text-ink m-0">
            วิธีชำระเงิน
          </h1>
          <button
            onClick={addMethod}
            className="flex items-center gap-1.5 px-[14px] py-[7px] border-[0.5px] border-shizen-border bg-white hover:bg-washi cursor-pointer text-xs tracking-widest uppercase text-ink"
          >
            <i className="ti ti-plus text-sm" />
            เพิ่มช่องทาง
          </button>
        </div>
        <div className="mt-3 h-[0.5px] bg-shizen-border" />
      </div>

      {/* Method cards */}
      <div className="flex flex-col gap-3 mb-6">
        {fetching ? (
          [1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[100px] border border-shizen-border bg-washi animate-pulse"
            />
          ))
        ) : methods.length === 0 ? (
          <div className="px-5 py-8 text-center border-[0.5px] border-dashed border-shizen-border">
            <p className="text-xs text-ink-muted mb-2.5">
              ยังไม่มีช่องทางชำระเงิน
            </p>
            <button
              onClick={addMethod}
              className="text-xs tracking-widest uppercase bg-transparent border-none cursor-pointer text-ink underline"
            >
              + เพิ่มช่องทางแรก
            </button>
          </div>
        ) : (
          methods.map((m, idx) => (
            <div
              key={idx}
              className={`border px-[18px] py-4 transition-opacity ${m.isActive ? "border-ink bg-white opacity-100" : "border-shizen-border bg-washi opacity-[0.65]"}`}
            >
              {/* Row: type badge + active badge + toggle + delete */}
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <select
                    value={m.type}
                    onChange={(e) => updateField(idx, "type", e.target.value)}
                    className="text-xs tracking-widest uppercase px-[6px] py-[2px] bg-shizen-border text-ink-muted border-none cursor-pointer outline-none"
                  >
                    {TYPE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  {m.isActive && (
                    <span className="text-xs tracking-widest uppercase px-[7px] py-[2px] bg-[#D1FAE5] text-[#065F46]">
                      เปิดใช้งาน
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Toggle */}
                  <button
                    onClick={() => toggleActive(idx)}
                    title={m.isActive ? "ปิดใช้งาน" : "เปิดใช้งาน"}
                    className={`w-9 h-5 rounded-[10px] border-none cursor-pointer flex-shrink-0 relative transition-colors duration-200 ${m.isActive ? "bg-ink" : "bg-shizen-border"}`}
                  >
                    <span
                      className="absolute top-[3px] w-[14px] h-[14px] rounded-full bg-white transition-[left] duration-200"
                      style={{ left: m.isActive ? 19 : 3 }}
                    />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => removeMethod(idx)}
                    title="ลบ"
                    className="bg-transparent border-none cursor-pointer text-ink-muted hover:text-[#991B1B] px-1 py-0.5 leading-none"
                  >
                    <i className="ti ti-trash text-sm" />
                  </button>
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={fieldLabelCls}>ชื่อ *</label>
                  <input
                    value={m.name}
                    onChange={(e) => updateField(idx, "name", e.target.value)}
                    placeholder="เช่น ชำระเงินปลายทาง"
                    className={fieldInputCls}
                  />
                </div>
                <div>
                  <label className={fieldLabelCls}>คำอธิบาย</label>
                  <input
                    value={m.description}
                    onChange={(e) =>
                      updateField(idx, "description", e.target.value)
                    }
                    placeholder="เช่น จ่ายเงินสดเมื่อได้รับสินค้า"
                    className={fieldInputCls}
                  />
                </div>
                <div className="col-span-2">
                  <label className={fieldLabelCls}>คำแนะนำ / ขั้นตอน</label>
                  <input
                    value={m.instructions}
                    onChange={(e) =>
                      updateField(idx, "instructions", e.target.value)
                    }
                    placeholder="เช่น ทีมงานจะติดต่อกลับเพื่อยืนยันออเดอร์ภายใน 24 ชั่วโมง"
                    className={fieldInputCls}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Save */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className={`px-7 py-2.5 border-none text-xs  uppercase bg-ink text-washi ${saving ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
        >
          {saving ? "กำลังบันทึก..." : "บันทึก"}
        </button>
        {saved && (
          <span className="text-xs text-[#16A34A] tracking-widest">
            ✓ บันทึกแล้ว
          </span>
        )}
      </div>
    </div>
  );
}
