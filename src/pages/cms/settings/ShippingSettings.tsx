import { useState, useEffect } from "react";
import { shippingApi, type ShippingCarrier } from "../../../lib/api";
import { useFetch, useAction } from "../../../lib/apiFetch";

const inputCls =
  "w-full px-[10px] py-[7px] text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none";
const labelCls = "block text-xs  uppercase text-ink-muted mb-[5px]";

function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <div
      onClick={onChange}
      title={value ? "คลิกเพื่อปิด" : "คลิกเพื่อเปิด"}
      className={`w-9 h-5 rounded-full flex-shrink-0 cursor-pointer relative transition-colors duration-200 ${value ? "bg-ink" : "bg-[#D1CBC2]"}`}
    >
      <div
        className="absolute top-[3px] w-[14px] h-[14px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-[left] duration-[180ms]"
        style={{ left: value ? 19 : 3 }}
      />
    </div>
  );
}

const EMPTY_CARRIER: ShippingCarrier = {
  id: "",
  name: "",
  trackingUrl: "",
  isActive: true,
};

interface CarrierRowProps {
  carrier: ShippingCarrier;
  onChange: (c: ShippingCarrier) => void;
  onDelete: () => void;
}

function CarrierRow({ carrier, onChange, onDelete }: CarrierRowProps) {
  return (
    <div
      className="grid gap-2 items-center px-4 py-[10px] border-b-[0.5px] border-shizen-border bg-white"
      style={{ gridTemplateColumns: "1fr 2fr 80px 44px" }}
    >
      <input
        value={carrier.name}
        onChange={(e) => onChange({ ...carrier, name: e.target.value })}
        className={inputCls}
        placeholder="ชื่อผู้ให้บริการ"
      />
      <input
        value={carrier.trackingUrl}
        onChange={(e) => onChange({ ...carrier, trackingUrl: e.target.value })}
        className={`${inputCls} font-mono text-xs`}
        placeholder="https://.../{number}"
      />
      <div className="flex items-center gap-1.5">
        <Toggle
          value={carrier.isActive}
          onChange={() => onChange({ ...carrier, isActive: !carrier.isActive })}
        />
        <span
          className={`text-xs ${carrier.isActive ? "text-ink" : "text-ink-muted"}`}
        >
          {carrier.isActive ? "เปิด" : "ปิด"}
        </span>
      </div>
      <button
        onClick={onDelete}
        className="bg-transparent hover:bg-[#fff5f5] border-[0.5px] border-shizen-border px-2 py-1.5 cursor-pointer text-[#993C1D]"
      >
        <i className="ti ti-trash text-xs" />
      </button>
    </div>
  );
}

export default function ShippingSettings() {
  const { data, loading } = useFetch(() => shippingApi.getConfig());
  const saveAction = useAction(
    (body: Parameters<typeof shippingApi.updateConfig>[0]) =>
      shippingApi.updateConfig(body),
  );

  const [carriers, setCarriers] = useState<ShippingCarrier[]>([]);
  const [codEnabled, setCodEnabled] = useState(true);
  const [freeThreshold, setFreeThreshold] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data?.data) {
      setCarriers(data.data.carriers);
      setCodEnabled(data.data.codEnabled);
      setFreeThreshold(data.data.freeShippingThreshold);
    }
  }, [data]);

  const handleSave = async () => {
    const res = await saveAction.execute({
      carriers,
      codEnabled,
      freeShippingThreshold: freeThreshold,
    });
    if (res) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  const updateCarrier = (idx: number, c: ShippingCarrier) =>
    setCarriers((prev) => prev.map((item, i) => (i === idx ? c : item)));

  const deleteCarrier = (idx: number) =>
    setCarriers((prev) => prev.filter((_, i) => i !== idx));

  const addCarrier = () =>
    setCarriers((prev) => [
      ...prev,
      { ...EMPTY_CARRIER, id: `carrier-${Date.now()}` },
    ]);

  return (
    <div className="min-h-screen bg-washi">
      {/* Header */}
      <div className="px-8 pt-7 pb-6 border-b-[0.5px] border-shizen-border bg-white flex items-end justify-between">
        <div>
          <p className="text-xs tracking-widest uppercase text-primary m-0 mb-1.5">
            CMS · Settings
          </p>
          <h1 className="font-shippori text-3xl text-ink m-0">การจัดส่ง</h1>
        </div>
        <div className="flex items-center gap-2.5">
          {saved && (
            <span className="text-xs text-[#2E7D32] flex items-center gap-1">
              <i className="ti ti-check text-sm" />
              บันทึกแล้ว
            </span>
          )}
          {saveAction.error && (
            <span className="text-xs text-[#993C1D]">
              {saveAction.error}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saveAction.loading}
            className={`bg-ink text-washi border-none px-5 py-2 text-xs tracking-widest cursor-pointer${saveAction.loading ? " opacity-60" : ""}`}
          >
            {saveAction.loading ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </div>

      <div className="px-8 py-6 flex flex-col gap-6 max-w-[860px]">
        {/* General */}
        <section>
          <p className="text-xs  uppercase text-ink-muted m-0 mb-3">
            ทั่วไป
          </p>
          <div className="bg-white border-[0.5px] border-shizen-border px-5 py-4 flex flex-col gap-[14px]">
            {/* COD */}
            <div className="flex items-center gap-3">
              <Toggle
                value={codEnabled}
                onChange={() => setCodEnabled((v) => !v)}
              />
              <div>
                <p className="text-xs text-ink m-0 mb-0.5 font-medium">
                  เปิดใช้การชำระเงินปลายทาง (COD)
                </p>
                <p className="text-xs text-ink-muted m-0">
                  ลูกค้าชำระเงินเมื่อได้รับสินค้า
                </p>
              </div>
            </div>
            {/* Free shipping */}
            <div
              className="grid items-end gap-3"
              style={{ gridTemplateColumns: "200px 1fr" }}
            >
              <div>
                <label className={labelCls}>จัดส่งฟรีเมื่อซื้อเกิน (฿)</label>
                <input
                  type="number"
                  min={0}
                  value={freeThreshold}
                  onChange={(e) =>
                    setFreeThreshold(Math.max(0, Number(e.target.value)))
                  }
                  className={inputCls}
                />
              </div>
              <p className="text-xs text-ink-muted m-0 mb-2">
                {freeThreshold === 0
                  ? "จัดส่งฟรีทุกออเดอร์"
                  : `จัดส่งฟรีเมื่อซื้อครบ ฿${freeThreshold.toLocaleString()}`}
              </p>
            </div>
          </div>
        </section>

        {/* Carriers */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs  uppercase text-ink-muted m-0">
              ผู้ให้บริการขนส่ง
            </p>
            <button
              onClick={addCarrier}
              className="flex items-center gap-[5px] bg-transparent hover:bg-washi border-[0.5px] border-shizen-border px-3 py-1.5 text-xs cursor-pointer text-ink"
            >
              <i className="ti ti-plus text-xs" />
              เพิ่มผู้ให้บริการ
            </button>
          </div>

          <div className="border-[0.5px] border-shizen-border overflow-hidden">
            {/* Table header */}
            <div
              className="grid gap-2 px-4 py-2 bg-washi border-b-[0.5px] border-shizen-border"
              style={{ gridTemplateColumns: "1fr 2fr 80px 44px" }}
            >
              <span className="text-xs tracking-widest uppercase text-ink-muted">
                ชื่อ
              </span>
              <span className="text-xs tracking-widest uppercase text-ink-muted">
                URL ติดตามพัสดุ ({`{number}`} = เลขติดตาม)
              </span>
              <span className="text-xs tracking-widest uppercase text-ink-muted">
                สถานะ
              </span>
              <span />
            </div>

            {loading ? (
              <div className="px-4 py-8 text-center text-ink-muted text-xs">
                กำลังโหลด...
              </div>
            ) : carriers.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <i className="ti ti-truck text-3xl text-shizen-border block mb-2" />
                <p className="text-xs text-ink-muted m-0">
                  ยังไม่มีผู้ให้บริการ · กด "เพิ่มผู้ให้บริการ" เพื่อเริ่มต้น
                </p>
              </div>
            ) : (
              carriers.map((carrier, idx) => (
                <CarrierRow
                  key={carrier.id}
                  carrier={carrier}
                  onChange={(c) => updateCarrier(idx, c)}
                  onDelete={() => deleteCarrier(idx)}
                />
              ))
            )}
          </div>

          <p className="text-xs text-ink-muted mt-1.5">
            ผู้ให้บริการที่เปิดใช้จะแสดงให้ทีมงานเลือกเมื่ออัปเดตสถานะออเดอร์เป็น
            "จัดส่งแล้ว"
          </p>
        </section>
      </div>
    </div>
  );
}
