import { useState } from "react";
import { Address } from "../../types";
import BaseInputField from "../base/BaseInputField";
import BaseInputTextarea from "../base/BaseInputTextarea";

const LABELS: Address["label"][] = ["บ้าน", "ที่ทำงาน", "อื่นๆ"];
const EMPTY_FORM: Omit<Address, "id"> = {
  label: "บ้าน",
  name: "",
  phone: "",
  address: "",
  note: "",
  isDefault: false,
};

interface AddressFormProps {
  initial?: Omit<Address, "id">;
  onSave: (a: Omit<Address, "id">) => void;
  onCancel?: () => void;
  showCancel: boolean;
}

export default function AddressForm({
  initial,
  onSave,
  onCancel,
  showCancel,
}: AddressFormProps) {
  const [form, setForm] = useState<Omit<Address, "id">>(initial ?? EMPTY_FORM);
  const set = (f: keyof typeof form) => (value: string) =>
    setForm((p) => ({ ...p, [f]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Label pills */}
      <div>
        <p className="text-xs  uppercase mb-2 text-ink-muted">
          ประเภทที่อยู่
        </p>
        <div className="flex gap-2">
          {LABELS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setForm((p) => ({ ...p, label: l }))}
              className={`px-4 py-1.5 text-xs tracking-widest uppercase border transition-all duration-150 ${
                form.label === l
                  ? "bg-ink text-washi border-ink"
                  : "bg-transparent text-ink-muted border-shizen-border"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <BaseInputField
          field={{
            key: "name",
            label: "ชื่อ-นามสกุล",
            required: true,
            placeholder: "ชื่อผู้รับ",
          }}
          value={form.name}
          onChange={set("name")}
        />
        <BaseInputField
          field={{
            key: "phone",
            label: "เบอร์โทรศัพท์",
            type: "tel",
            required: true,
            placeholder: "0XX-XXX-XXXX",
          }}
          value={form.phone}
          onChange={set("phone")}
        />
      </div>

      <BaseInputTextarea
        field={{
          key: "address",
          label: "ที่อยู่จัดส่ง",
          required: true,
          rows: 3,
          placeholder:
            "บ้านเลขที่ ซอย ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์",
        }}
        value={form.address}
        onChange={set("address")}
      />

      <BaseInputField
        field={{
          key: "note",
          label: "หมายเหตุ",
          placeholder: "ข้อมูลเพิ่มเติม (ถ้ามี)",
        }}
        value={form.note}
        onChange={set("note")}
      />

      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) =>
            setForm((p) => ({ ...p, isDefault: e.target.checked }))
          }
          className="w-3.5 h-3.5 accent-[#1A1A1A]"
        />
        <span className="text-xs text-ink-muted">ตั้งเป็นที่อยู่เริ่มต้น</span>
      </label>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex-1 py-2.5 text-xs  uppercase bg-ink text-washi border-0 cursor-pointer transition-opacity hover:opacity-75"
        >
          บันทึกที่อยู่
        </button>
        {showCancel && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 text-xs  uppercase border border-shizen-border text-ink-muted bg-transparent cursor-pointer transition-colors hover:border-ink"
            style={{ borderWidth: "0.5px" }}
          >
            ยกเลิก
          </button>
        )}
      </div>
    </form>
  );
}
