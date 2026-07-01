import { useState } from "react";
import { type StorefrontConfig } from "../../../store/storefrontConfigStore";
import {
  Toggle,
  Chip,
  SectionBadge,
  TabDesc,
  ModalWrap,
  Field,
  ImageField,
  ImageUploadField,
  type SectionKey,
} from "./shared";
import { lSt, iSt } from "./shared";

interface TabOverviewProps {
  config: StorefrontConfig;
  onToggle: (section: SectionKey) => void;
  onUpdateSection: (section: SectionKey, data: Record<string, unknown>) => void;
  onReset: () => void;
}

export default function TabOverview({
  config,
  onToggle,
  onUpdateSection,
  onReset,
}: TabOverviewProps) {
  const [showReset, setShowReset] = useState(false);
  const [editing, setEditing] = useState<SectionKey | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>({});

  const openEdit = (s: SectionKey) => {
    setDraft({ ...config[s] });
    setEditing(s);
  };
  const set = (k: string, v: unknown) => setDraft((p) => ({ ...p, [k]: v }));
  const save = () => {
    if (editing) {
      onUpdateSection(editing, draft);
      setEditing(null);
    }
  };

  const CARDS = [
    {
      key: "hero" as const,
      n: 1,
      jp: "ヒーロー",
      th: "Hero Section",
      desc: "หน้าแรกที่ลูกค้าเห็น — ภาพใหญ่ด้านขวา หัวข้อ คำบรรยาย และปุ่ม CTA",
      preview: config.hero.image,
      previewText: config.hero.title?.split("\n")[0],
    },
    {
      key: "newArrivals" as const,
      n: 2,
      jp: "新着商品",
      th: "New Arrivals",
      desc: "กริดสินค้ามาใหม่ที่คัดเลือกแสดงบนหน้าแรก",
      preview: "",
      previewText: config.newArrivals.title,
    },
    {
      key: "promoBanner" as const,
      n: 3,
      jp: "バナー",
      th: "Promo Banner",
      desc: "แบนเนอร์โปรโมชันสองคอลัมน์ — ภาพซ้าย ข้อความขวา",
      preview: config.promoBanner.image,
      previewText: config.promoBanner.title?.split("\n")[0],
    },
    {
      key: "categories" as const,
      n: 4,
      jp: "カテゴリー",
      th: "Shop by Category",
      desc: "กริดหมวดหมู่สินค้าที่จัดเรียงบนหน้าแรก",
      preview: "",
      previewText: config.categories.title,
    },
  ];

  return (
    <>
      <TabDesc
        icon="ti-layout-dashboard"
        text="จัดการ section ที่แสดงบนหน้าหลักของร้าน — เปิด/ปิดแต่ละ section และแก้ไขเนื้อหาได้"
      />

      <div className="grid grid-cols-2 gap-3 mb-3">
        {CARDS.map(({ key, n, jp, th, desc, preview, previewText }) => (
          <div
            key={key}
            className="bg-white border-[0.5px] border-shizen-border overflow-hidden"
          >
            {/* image preview strip */}
            <div
              className={`h-[80px] relative overflow-hidden ${preview ? "" : "bg-washi"}`}
            >
              {preview ? (
                <img
                  src={preview}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <i
                    className="ti ti-photo"
                    style={{ fontSize: 22, color: "var(--border)" }}
                  />
                </div>
              )}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 60%)",
                }}
              />
              <div className="absolute bottom-2 left-3 right-3">
                {previewText && (
                  <p
                    className="text-white text-xs m-0 font-shippori overflow-hidden text-ellipsis whitespace-nowrap"
                    style={{ textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}
                  >
                    {previewText}
                  </p>
                )}
              </div>
              <div
                className="absolute top-2 left-[10px] px-2 py-[2px]"
                style={{ background: "rgba(0,0,0,0.55)" }}
              >
                <span
                  className="text-xs  uppercase"
                  style={{ color: "rgba(255,255,255,0.85)" }}
                >
                  SECTION {String(n).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="px-[14px] pt-3 pb-[10px]">
              <div className="flex justify-between items-start mb-1">
                <div>
                  <p className="font-shippori text-sm text-ink m-0 mb-[1px]">
                    {jp}
                  </p>
                  <p className="text-xs text-ink-muted m-0 tracking-wider">
                    {th}
                  </p>
                </div>
                <div className="flex items-center gap-[6px]">
                  <Chip label={th} active={config[key].visible} />
                  <Toggle
                    value={config[key].visible}
                    onChange={() => onToggle(key)}
                  />
                </div>
              </div>
              <p className="text-xs text-ink-muted mt-[6px] mb-[10px] leading-[1.55]">
                {desc}
              </p>
              <button
                onClick={() => openEdit(key)}
                className="transition-colors hover:bg-[#EEEAE4] flex items-center gap-[5px] bg-washi border-[0.5px] border-shizen-border px-3 py-[5px] text-xs cursor-pointer text-ink w-full justify-center"
              >
                <i className="ti ti-pencil" style={{ fontSize: 11 }} />
                แก้ไขเนื้อหา
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Status bar */}
      <div className="bg-white border-[0.5px] border-shizen-border px-4 py-[10px] flex items-center gap-[6px] flex-wrap">
        <span className="text-xs  uppercase text-ink-muted mr-1">
          สถานะหน้าร้าน
        </span>
        {CARDS.map(({ key, th }) => (
          <div
            key={key}
            className={`flex items-center gap-1 px-2 py-[3px] border-[0.5px] border-shizen-border ${config[key].visible ? "bg-[#F0F9F0]" : "bg-washi"}`}
          >
            <div
              className={`w-[5px] h-[5px] rounded-full ${config[key].visible ? "bg-[#4CAF50]" : "bg-[#CCC]"}`}
            />
            <span
              className={`text-xs ${config[key].visible ? "text-[#2E7D32]" : "text-ink-muted"}`}
            >
              {th}
            </span>
          </div>
        ))}
        <div className="flex-1" />
        <button
          onClick={() => setShowReset(true)}
          className="flex items-center gap-[5px] bg-transparent border-none p-0 py-[3px] text-xs cursor-pointer text-ink-muted"
        >
          <i className="ti ti-refresh" style={{ fontSize: 11 }} />
          รีเซ็ตค่าเริ่มต้น
        </button>
      </div>

      {/* Edit: Hero */}
      {editing === "hero" && (
        <ModalWrap
          title="Hero Section"
          subtitle="แก้ไข"
          onClose={() => setEditing(null)}
          onSave={save}
        >
          <SectionBadge n={1} label="ข้อความและปุ่ม" />
          <Field
            label="Badge"
            value={draft.badge as string}
            onChange={(v) => set("badge", v)}
            hint="ข้อความเล็กด้านบน เช่น 新作 — Collection 2025"
          />
          <Field
            label="หัวข้อหลัก"
            value={draft.title as string}
            onChange={(v) => set("title", v)}
            rows={2}
            hint="กด Enter เพื่อขึ้นบรรทัดใหม่"
          />
          <Field
            label="คำบรรยาย"
            value={draft.subtitle as string}
            onChange={(v) => set("subtitle", v)}
            rows={2}
          />
          <div className="grid grid-cols-2 gap-[10px]">
            <Field
              label="ปุ่มหลัก"
              value={draft.ctaPrimary as string}
              onChange={(v) => set("ctaPrimary", v)}
            />
            <Field
              label="ปุ่มรอง"
              value={draft.ctaSecondary as string}
              onChange={(v) => set("ctaSecondary", v)}
            />
          </div>
          <div className="h-[0.5px] bg-shizen-border my-1 mb-4" />
          <SectionBadge n={2} label="การ์ดสินค้า" />
          <div className="grid grid-cols-2 gap-[10px]">
            <Field
              label="ชื่อสินค้า"
              value={draft.productName as string}
              onChange={(v) => set("productName", v)}
            />
            <div className="mb-3">
              <label className={lSt}>ราคา (฿)</label>
              <input
                type="number"
                value={draft.productPrice as number}
                onChange={(e) => set("productPrice", Number(e.target.value))}
                className={iSt}
              />
            </div>
          </div>
          <div className="h-[0.5px] bg-shizen-border my-1 mb-4" />
          <SectionBadge n={3} label="รูปภาพ" />
          <ImageUploadField
            label="รูปภาพด้านขวา"
            value={(draft.image as string) ?? ""}
            onChange={(v) => set("image", v)}
          />
        </ModalWrap>
      )}

      {editing === "newArrivals" && (
        <ModalWrap
          title="New Arrivals"
          subtitle="แก้ไขหัวข้อ Section"
          onClose={() => setEditing(null)}
          onSave={save}
        >
          <p className="text-xs text-ink-muted m-0 mb-4 leading-[1.6]">
            หัวข้อที่แสดงเหนือกริดสินค้าบนหน้าแรก · จัดการสินค้าจริงได้ที่แท็บ
            "สินค้าแนะนำ"
          </p>
          <Field
            label="ป้ายภาษาญี่ปุ่น"
            value={draft.label as string}
            onChange={(v) => set("label", v)}
            hint="เช่น 新着"
          />
          <Field
            label="หัวข้อภาษาอังกฤษ"
            value={draft.title as string}
            onChange={(v) => set("title", v)}
          />
        </ModalWrap>
      )}

      {editing === "promoBanner" && (
        <ModalWrap
          title="Promo Banner"
          subtitle="แก้ไข"
          onClose={() => setEditing(null)}
          onSave={save}
        >
          <SectionBadge n={1} label="ข้อความ" />
          <Field
            label="Badge"
            value={draft.badge as string}
            onChange={(v) => set("badge", v)}
          />
          <Field
            label="หัวข้อ"
            value={draft.title as string}
            onChange={(v) => set("title", v)}
            rows={2}
            hint="กด Enter เพื่อขึ้นบรรทัดใหม่"
          />
          <Field
            label="คำบรรยาย"
            value={draft.subtitle as string}
            onChange={(v) => set("subtitle", v)}
            rows={2}
          />
          <Field
            label="ข้อความปุ่ม"
            value={draft.cta as string}
            onChange={(v) => set("cta", v)}
          />
          <div className="h-[0.5px] bg-shizen-border my-1 mb-4" />
          <SectionBadge n={2} label="รูปภาพ" />
          <ImageField
            label="รูปภาพด้านซ้าย"
            value={(draft.image as string) ?? ""}
            onChange={(v) => set("image", v)}
          />
        </ModalWrap>
      )}

      {editing === "categories" && (
        <ModalWrap
          title="Shop by Category"
          subtitle="แก้ไขหัวข้อ Section"
          onClose={() => setEditing(null)}
          onSave={save}
        >
          <p className="text-xs text-ink-muted m-0 mb-4 leading-[1.6]">
            หัวข้อที่แสดงเหนือกริดหมวดหมู่ · จัดการหมวดหมู่จริงได้ที่แท็บ
            "หมวดหมู่"
          </p>
          <Field
            label="ป้ายภาษาญี่ปุ่น"
            value={draft.label as string}
            onChange={(v) => set("label", v)}
            hint="เช่น カテゴリー"
          />
          <Field
            label="หัวข้อภาษาอังกฤษ"
            value={draft.title as string}
            onChange={(v) => set("title", v)}
          />
        </ModalWrap>
      )}

      {showReset && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center"
          style={{
            background: "rgba(20,18,16,0.5)",
            backdropFilter: "blur(3px)",
          }}
          onClick={() => setShowReset(false)}
        >
          <div
            className="w-[360px] bg-white"
            style={{ boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-[22px] pt-5 pb-[14px]">
              <div className="flex items-center gap-2 mb-[10px]">
                <i
                  className="ti ti-alert-triangle text-[#993C1D]"
                  style={{ fontSize: 16 }}
                />
                <p className="font-shippori text-sm text-ink m-0">
                  รีเซ็ตทุกอย่าง?
                </p>
              </div>
              <p className="text-xs text-ink-muted m-0 leading-[1.7]">
                การเปลี่ยนแปลงทั้งหมด รวมถึงสินค้า หมวดหมู่ คอลเลกชัน
                และเกี่ยวกับเรา จะถูกรีเซ็ตเป็นค่าเริ่มต้น
              </p>
            </div>
            <div className="px-[22px] py-3 border-t-[0.5px] border-shizen-border flex gap-2 justify-end">
              <button
                onClick={() => setShowReset(false)}
                className="bg-transparent border-[0.5px] border-shizen-border px-4 py-[7px] text-xs cursor-pointer text-ink-muted"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  onReset();
                  setShowReset(false);
                }}
                className="bg-[#993C1D] text-white border-none px-5 py-[7px] text-xs cursor-pointer"
              >
                รีเซ็ต
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
