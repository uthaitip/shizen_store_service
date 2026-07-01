import { useState, useEffect } from "react";
import { type CmsProduct } from "../../../lib/api";
import { type StoreCollection } from "../../../store/storefrontDataStore";
import BaseInputField from "../../base/BaseInputField";
import BaseInputTextarea from "../../base/BaseInputTextarea";
import ImageUploader, { type ImgEntry } from "./ImageUploader";
import CategoryAutocomplete from "./CategoryAutocomplete";

export interface ProductModalProps {
  mode: "add" | "edit";
  product: CmsProduct | null;
  saving: boolean;
  saveError: string | null;
  availableCollections: StoreCollection[];
  onSave: (payload: FormData) => void;
  onClose: () => void;
}

export default function ProductModal({
  mode,
  product,
  saving,
  saveError,
  availableCollections,
  onSave,
  onClose,
}: ProductModalProps) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product?.price ?? 0);
  const [stock, setStock] = useState(product?.stock ?? 0);
  const [category, setCategory] = useState(product?.category ?? "");
  const [selectedCollections, setSelectedCollections] = useState<string[]>(
    product?.collections ?? [],
  );
  const [localErr, setLocalErr] = useState("");

  const [createImages, setCreateImages] = useState<ImgEntry[]>([]);
  const [primaryIdx, setPrimaryIdx] = useState(0);

  const [existingImages, setExistingImages] = useState<
    { url: string; isPrimary: boolean }[]
  >(product?.images ?? []);
  const [newImages, setNewImages] = useState<ImgEntry[]>([]);

  const err = localErr || saveError || "";

  useEffect(() => {
    return () => {
      createImages.forEach((img) => URL.revokeObjectURL(img.src));
      newImages.forEach((img) => URL.revokeObjectURL(img.src));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const addNewImagesForEdit = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setNewImages((p) => [
      ...p,
      ...Array.from(files).map((f) => ({
        src: URL.createObjectURL(f),
        file: f,
      })),
    ]);
  };

  const removeNewImage = (idx: number) => {
    URL.revokeObjectURL(newImages[idx].src);
    setNewImages((p) => p.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setLocalErr("กรุณาระบุชื่อสินค้า");
      return;
    }
    setLocalErr("");

    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("description", description);
    fd.append("price", String(price));
    fd.append("stock", String(stock));
    fd.append("category", category);
    fd.append("collections", JSON.stringify(selectedCollections));

    if (mode === "add") {
      const sorted = [
        ...createImages.slice(primaryIdx),
        ...createImages.slice(0, primaryIdx),
      ];
      sorted.forEach((img) => fd.append("images", img.file));
    } else {
      fd.append("keepImages", JSON.stringify(existingImages));
      newImages.forEach((img) => fd.append("images", img.file));
    }

    onSave(fd);
  };

  const totalEditImages = existingImages.length + newImages.length;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/[0.4] backdrop-blur-sm z-[200]"
      />

      {/* Modal */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] bg-washi border border-shizen-border shadow-2xl z-[201] max-h-[92vh] overflow-y-auto"
        style={{ borderWidth: "0.5px" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-[18px] border-b border-shizen-border bg-white sticky top-0 z-[1]"
          style={{ borderWidth: "0.5px" }}
        >
          <div>
            <p className="text-xs tracking-widest uppercase text-primary m-0 mb-[2px]">
              {mode === "add" ? "เพิ่มใหม่" : "แก้ไข"}
            </p>
            <p className="font-shippori text-sm text-ink m-0">สินค้า</p>
          </div>
          <button
            onClick={onClose}
            className="bg-transparent border-none cursor-pointer text-ink-muted p-1"
          >
            <i className="ti ti-x text-base" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="px-6 py-5 flex flex-col gap-[14px]"
        >
          {err && (
            <p
              className="text-xs px-[10px] py-[7px] m-0 border border-red-300 bg-[#fff5f5] text-[#993C1D]"
              style={{ borderWidth: "0.5px" }}
            >
              {err}
            </p>
          )}

          {/* ── Images ── */}
          {mode === "add" ? (
            <>
              <ImageUploader
                images={createImages}
                primaryIdx={primaryIdx}
                onAdd={(e) => setCreateImages((p) => [...p, ...e])}
                onRemove={(i) => {
                  setCreateImages((p) => p.filter((_, j) => j !== i));
                  setPrimaryIdx((p) => (i < p ? p - 1 : i === p ? 0 : p));
                }}
                onSetPrimary={setPrimaryIdx}
              />
              {createImages.length > 1 && (
                <p className="text-xs text-ink-muted -mt-1.5 mb-0">
                  คลิกที่ภาพเพื่อตั้งเป็นภาพหลัก
                </p>
              )}
            </>
          ) : (
            <div>
              <label className="block text-xs  uppercase text-ink-muted mb-1.5">
                รูปภาพ
              </label>
              {totalEditImages > 0 ? (
                <div className="grid grid-cols-4 gap-2">
                  {existingImages.map((img, idx) => (
                    <div
                      key={img.url}
                      className={`relative aspect-square overflow-hidden border-2 ${idx === 0 ? "border-primary" : "border-shizen-border"}`}
                    >
                      <img
                        src={img.url}
                        alt=""
                        className="w-full h-full object-cover block"
                      />
                      {idx === 0 && (
                        <div className="absolute top-0 left-0 bg-primary text-white font-bold px-1.5 py-0.5 text-xs">
                          หลัก
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setExistingImages((p) =>
                            p.filter((_, i) => i !== idx),
                          )
                        }
                        className="absolute top-[2px] right-[2px] w-[18px] h-[18px] bg-black/55 border-none cursor-pointer flex items-center justify-center text-white p-0"
                      >
                        <i className="ti ti-x text-xs" />
                      </button>
                    </div>
                  ))}
                  {newImages.map((img, idx) => {
                    const isPrimary = existingImages.length === 0 && idx === 0;
                    return (
                      <div
                        key={img.src}
                        className={`relative aspect-square overflow-hidden border-2 ${isPrimary ? "border-primary" : "border-shizen-border"}`}
                      >
                        <img
                          src={img.src}
                          alt=""
                          className="w-full h-full object-cover block"
                        />
                        {isPrimary && (
                          <div className="absolute top-0 left-0 bg-primary text-white font-bold px-1.5 py-0.5 text-xs">
                            หลัก
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => removeNewImage(idx)}
                          className="absolute top-[2px] right-[2px] w-[18px] h-[18px] bg-black/55 border-none cursor-pointer flex items-center justify-center text-white p-0"
                        >
                          <i className="ti ti-x text-xs" />
                        </button>
                      </div>
                    );
                  })}
                  <label className="aspect-square border border-dashed border-shizen-border cursor-pointer flex flex-col items-center justify-center gap-1 text-ink-muted bg-washi">
                    <i className="ti ti-plus text-base" />
                    <span className="text-xs tracking-widest">เพิ่ม</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      hidden
                      onChange={(e) => addNewImagesForEdit(e.target.files)}
                    />
                  </label>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 px-4 py-7 border border-dashed border-shizen-border bg-washi cursor-pointer">
                  <i className="ti ti-photo-up text-ink-muted text-3xl" />
                  <div className="text-center">
                    <p className="text-xs text-ink-muted m-0">
                      คลิกเพื่ออัปโหลด หรือลากวางที่นี่
                    </p>
                    <p className="text-xs text-shizen-border m-0 mt-1 tracking-widest">
                      PNG · JPG · WEBP
                    </p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    hidden
                    onChange={(e) => addNewImagesForEdit(e.target.files)}
                  />
                </label>
              )}
            </div>
          )}

          {/* ── Fields ── */}
          <BaseInputField
            field={{ key: "name", label: "ชื่อสินค้า", required: true }}
            value={name}
            onChange={setName}
          />

          <div className="grid grid-cols-2 gap-3">
            <BaseInputField
              field={{
                key: "price",
                label: "ราคา (฿)",
                type: "number",
                required: true,
                prefixIcon: "ti-currency-baht",
              }}
              value={price}
              onChange={(v) => setPrice(Number(v))}
            />
            <BaseInputField
              field={{ key: "stock", label: "สต็อก", placeholder: "0" }}
              value={stock === 0 ? "" : String(stock)}
              onChange={(v) =>
                setStock(v === "" ? 0 : Math.max(0, parseInt(v) || 0))
              }
            />
          </div>

          <div>
            <label className="block text-xs  uppercase text-ink-muted mb-1.5">
              หมวดหมู่
            </label>
            <CategoryAutocomplete value={category} onChange={setCategory} />
          </div>

          {availableCollections.length > 0 && (
            <div>
              <label className="block text-xs  uppercase text-ink-muted mb-1.5">
                คอลเลกชัน
              </label>
              <div className="flex flex-col gap-1.5">
                {availableCollections.map((col) => {
                  const checked = selectedCollections.includes(col.id);
                  return (
                    <label
                      key={col.id}
                      className="flex items-center gap-2.5 px-3 py-2 border border-shizen-border bg-washi cursor-pointer hover:bg-white transition-colors"
                      style={{ borderWidth: "0.5px" }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedCollections((prev) =>
                            checked
                              ? prev.filter((id) => id !== col.id)
                              : [...prev, col.id],
                          )
                        }
                        className="w-3.5 h-3.5 accent-ink"
                      />
                      <span className="font-shippori text-sm text-ink">
                        {col.nameJp}
                      </span>
                      <span className="text-xs text-ink-muted">{col.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <BaseInputTextarea
            field={{ key: "description", label: "รายละเอียด", rows: 3 }}
            value={description}
            onChange={setDescription}
          />

          {/* ── Actions ── */}
          <div className="flex gap-2.5 pt-1">
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 py-[10px] text-xs tracking-widest uppercase bg-ink text-washi border-none cursor-pointer${saving ? " opacity-60" : ""}`}
            >
              {saving ? "กำลังบันทึก..." : "บันทึก"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-[10px] text-xs bg-transparent text-ink-muted border border-shizen-border cursor-pointer"
              style={{ borderWidth: "0.5px" }}
            >
              ยกเลิก
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
