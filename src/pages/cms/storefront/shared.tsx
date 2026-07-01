import React from "react";
import { storefrontApi } from "../../../lib/api";

export const lSt =
  "block text-xs tracking-widest uppercase text-ink-muted mb-1";
export const iSt =
  "w-full px-[10px] py-[7px] text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none rounded-none";
export const taSt = iSt + " resize-y";

export type SectionKey = "hero" | "newArrivals" | "promoBanner" | "categories";

export function Toggle({
  value,
  onChange,
}: {
  value: boolean;
  onChange: () => void;
}) {
  return (
    <div
      onClick={onChange}
      title={value ? "คลิกเพื่อซ่อน" : "คลิกเพื่อแสดง"}
      className={`relative cursor-pointer flex-shrink-0 transition-colors duration-200 rounded-full ${value ? "bg-ink" : "bg-[#D1CBC2]"}`}
      style={{ width: 36, height: 20 }}
    >
      <div
        className="absolute top-[3px] w-[14px] h-[14px] rounded-full bg-white transition-all duration-[0.18s]"
        style={{ left: value ? 19 : 3, boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }}
      />
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  rows,
  hint,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <div className="mb-3">
      <label className={lSt}>{label}</label>
      {rows ? (
        <textarea
          rows={rows}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className={taSt}
        />
      ) : (
        <input
          type="text"
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className={iSt}
        />
      )}
      {hint && (
        <p className="text-xs text-ink-muted mt-[3px] leading-[1.5] mb-0">
          {hint}
        </p>
      )}
    </div>
  );
}

export function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const url = await storefrontApi.uploadImage(form);
      onChange(url);
    } catch {
      /* non-fatal */
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <label className={lSt + " mb-0"}>{label}</label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="text-xs tracking-widest bg-none border-[0.5px] border-shizen-border px-2 py-[3px] cursor-pointer text-ink-muted flex items-center gap-1"
        >
          <i
            className={
              uploading ? "ti ti-loader-2 animate-spin" : "ti ti-upload"
            }
            style={{ fontSize: 10 }}
          />
          {uploading ? "กำลังอัปโหลด..." : "อัปโหลด"}
        </button>
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={iSt}
        placeholder="https://..."
      />
      {value && (
        <div
          className="mt-[6px] relative overflow-hidden border-[0.5px] border-shizen-border"
          style={{ height: 110 }}
        >
          <img src={value} alt="" className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const url = await storefrontApi.uploadImage(form);
      onChange(url);
    } catch {
      /* non-fatal */
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="mb-3">
      <label className={lSt}>{label}</label>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      {value ? (
        <div className="relative border-[0.5px] border-shizen-border overflow-hidden">
          <img
            src={value}
            alt=""
            className="w-full object-cover block"
            style={{ height: 160 }}
          />
          <button
            onClick={() => {
              onChange("");
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="absolute top-2 right-2 border-none text-white w-[26px] h-[26px] cursor-pointer flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.55)" }}
          >
            <i className="ti ti-x" style={{ fontSize: 12 }} />
          </button>
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={`absolute bottom-2 right-2 border-none text-white px-[10px] py-1 text-xs tracking-widest flex items-center gap-1 ${uploading ? "cursor-wait" : "cursor-pointer"}`}
            style={{ background: "rgba(0,0,0,0.55)" }}
          >
            <i
              className={
                uploading ? "ti ti-loader-2 animate-spin" : "ti ti-refresh"
              }
              style={{ fontSize: 11 }}
            />
            {uploading ? "กำลังอัปโหลด..." : "เปลี่ยนภาพ"}
          </button>
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          className={`transition-colors hover:bg-[#EEEAE4] h-[120px] border-[0.5px] border-dashed border-shizen-border flex flex-col items-center justify-center gap-2 bg-washi ${uploading ? "cursor-wait" : "cursor-pointer"}`}
        >
          <i
            className={
              uploading ? "ti ti-loader-2 animate-spin" : "ti ti-cloud-upload"
            }
            style={{ fontSize: 22, color: "var(--muted)" }}
          />
          <span className="text-xs text-ink-muted">
            {uploading ? "กำลังอัปโหลด..." : "คลิกเพื่ออัปโหลดภาพ"}
          </span>
        </div>
      )}
    </div>
  );
}

export function ModalWrap({
  title,
  subtitle,
  onClose,
  onSave,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSave: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-5"
      style={{ background: "rgba(20,18,16,0.5)", backdropFilter: "blur(3px)" }}
      onClick={onClose}
    >
      <div
        className="w-[500px] max-h-[92vh] overflow-y-auto bg-white"
        style={{ boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-[22px] py-4 border-b-[0.5px] border-shizen-border flex justify-between items-center sticky top-0 bg-white z-[1]">
          <div>
            {subtitle && (
              <p className="text-xs tracking-widest uppercase text-primary mb-[2px] mt-0">
                {subtitle}
              </p>
            )}
            <p className="font-shippori text-sm text-ink m-0">{title}</p>
          </div>
          <button
            onClick={onClose}
            className="bg-none border-none cursor-pointer text-ink-muted text-base leading-none p-1"
          >
            <i className="ti ti-x" />
          </button>
        </div>
        <div className="px-[22px] py-[18px]">{children}</div>
        <div className="px-[22px] py-3 border-t-[0.5px] border-shizen-border flex gap-2 justify-end sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            className="bg-transparent border-[0.5px] border-shizen-border px-4 py-[7px] text-xs cursor-pointer text-ink-muted"
          >
            ยกเลิก
          </button>
          <button
            onClick={onSave}
            className="bg-ink text-washi border-none px-5 py-[7px] text-xs tracking-widest cursor-pointer"
          >
            บันทึก
          </button>
        </div>
      </div>
    </div>
  );
}

export function Chip({ active }: { label?: string; active: boolean }) {
  return (
    <span
      className={`text-xs px-[7px] py-[2px] rounded-[2px] tracking-widest border-[0.5px] ${active ? "bg-[#E8F5E9] text-[#2E7D32] border-[#A5D6A7]" : "bg-washi text-ink-muted border-shizen-border"}`}
    >
      {active ? "แสดง" : "ซ่อน"}
    </span>
  );
}

export function SectionBadge({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-[18px]">
      <div className="w-6 h-6 bg-ink flex items-center justify-center">
        <span className="text-xs text-white font-semibold">{n}</span>
      </div>
      <span className="text-xs  uppercase text-ink-muted">{label}</span>
    </div>
  );
}

export function TabDesc({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-center gap-2 mb-5 px-[14px] py-[10px] bg-white border-[0.5px] border-shizen-border">
      <i
        className={`ti ${icon}`}
        style={{ fontSize: 13, color: "var(--gold)" }}
      />
      <span className="text-xs text-ink-muted leading-[1.5]">{text}</span>
    </div>
  );
}
