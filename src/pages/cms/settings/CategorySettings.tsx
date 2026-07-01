import { useState } from "react";
import { type Category } from "../../../lib/api";
import { useCmsCategories } from "../../../hooks/useCmsCategories";
import DataTable, { type Column } from "../../../components/base/DataTable";
import ConfirmModal from "../../../components/base/ConfirmModal";

const inputCls =
  "w-full px-[10px] py-[8px] text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none";
const labelCls = "block text-xs  uppercase text-ink-muted mb-[5px]";

interface ModalProps {
  initial?: Category | null;
  saving: boolean;
  saveError: string | null;
  onSave: (name: string, description: string, code?: string) => void;
  onClose: () => void;
}

function CategoryModal({
  initial,
  saving,
  saveError,
  onSave,
  onClose,
}: ModalProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [code, setCode] = useState(initial?.code ?? "");
  const [desc, setDesc] = useState(initial?.description ?? "");
  const [localErr, setLocalErr] = useState("");

  const err = localErr || saveError || "";

  const save = () => {
    if (!name.trim()) {
      setLocalErr("กรุณาระบุชื่อหมวดหมู่");
      return;
    }
    setLocalErr("");
    onSave(name, desc, initial ? code : undefined);
  };

  return (
    <div
      className="fixed inset-0 bg-[rgba(26,26,26,0.45)] backdrop-blur-[2px] z-[200] flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="w-[420px] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* header */}
        <div className="px-6 pt-[18px] pb-[14px] border-b-[0.5px] border-shizen-border flex justify-between items-center">
          <div>
            <p className="text-xs tracking-widest uppercase text-primary m-0 mb-[3px]">
              {initial ? "แก้ไข" : "เพิ่มใหม่"}
            </p>
            <p className="font-shippori text-sm text-ink m-0">หมวดหมู่</p>
          </div>
          <button
            onClick={onClose}
            className="bg-transparent border-none cursor-pointer text-ink-muted text-base"
          >
            <i className="ti ti-x" />
          </button>
        </div>

        {/* body */}
        <div className="px-6 py-[18px]">
          {err && (
            <p className="text-xs text-[#993C1D] mb-3 px-[10px] py-[7px] bg-[#fff5f5] border-[0.5px] border-[#fca5a5]">
              {err}
            </p>
          )}
          <div className="mb-[14px]">
            <label className={labelCls}>ชื่อหมวดหมู่ *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
              placeholder="เช่น บอนไซ"
            />
          </div>
          {initial ? (
            <div className="mb-[14px]">
              <label className={labelCls}>รหัส (Code)</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={`${inputCls} font-mono`}
                placeholder="เช่น bonsai"
              />
            </div>
          ) : (
            <p className="text-xs text-ink-muted mb-[14px]">
              รหัส (code) จะถูก generate อัตโนมัติจากชื่อ
            </p>
          )}
          <div>
            <label className={labelCls}>คำอธิบาย</label>
            <textarea
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className={`${inputCls} resize-none`}
              placeholder="คำอธิบายหมวดหมู่ (ไม่บังคับ)"
            />
          </div>
        </div>

        {/* footer */}
        <div className="px-6 py-3 border-t-[0.5px] border-shizen-border flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="bg-transparent border-[0.5px] border-shizen-border px-4 py-[7px] text-xs cursor-pointer text-ink-muted"
          >
            ยกเลิก
          </button>
          <button
            onClick={save}
            disabled={saving}
            className={`bg-ink text-washi border-none px-[18px] py-[7px] text-xs tracking-widest cursor-pointer${saving ? " opacity-60" : ""}`}
          >
            {saving ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CategorySettings() {
  const {
    categories,
    total,
    loading,
    page,
    pageSize,
    search,
    setPage,
    setSearch,
    refetch,
    create,
    update,
    remove,
  } = useCmsCategories();

  const [modal, setModal] = useState<"add" | Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const handleSave = async (
    name: string,
    description: string,
    code?: string,
  ) => {
    if (modal === "add") {
      const res = await create.execute({ name, description });
      if (res) {
        setModal(null);
        refetch();
      }
    } else if (modal) {
      const res = await update.execute(modal._id, { name, description, code });
      if (res) {
        setModal(null);
        refetch();
      }
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const res = await remove.execute(deleteTarget._id);
    if (res !== null) {
      setDeleteTarget(null);
      refetch();
    }
  };

  const columns: Column<Category>[] = [
    {
      key: "code",
      label: "รหัส",
      width: 140,
      render: (cat) => (
        <span className="font-mono text-xs text-primary tracking-wider">
          {cat.code}
        </span>
      ),
    },
    {
      key: "name",
      label: "ชื่อหมวดหมู่",
      render: (cat) => (
        <span className="text-xs text-ink font-medium">{cat.name}</span>
      ),
    },
    {
      key: "description",
      label: "คำอธิบาย",
      render: (cat) => (
        <span className="text-xs text-ink-muted">
          {cat.description || "—"}
        </span>
      ),
    },
    {
      key: "createdBy",
      label: "สร้างโดย",
      width: 160,
      render: (cat) => (
        <span className="text-xs text-ink-muted">
          {cat.createdBy?.name}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      width: 100,
      align: "right",
      render: (cat) => (
        <div className="flex gap-[6px] justify-end">
          <button
            onClick={() => setModal(cat)}
            className="bg-transparent hover:bg-washi border-[0.5px] border-shizen-border px-[10px] py-[5px] text-xs cursor-pointer text-ink"
          >
            <i className="ti ti-pencil text-xs" />
          </button>
          <button
            onClick={() => setDeleteTarget(cat)}
            className="bg-transparent hover:bg-[#fff5f5] border-[0.5px] border-shizen-border px-[10px] py-[5px] text-xs cursor-pointer text-[#993C1D]"
          >
            <i className="ti ti-trash text-xs" />
          </button>
        </div>
      ),
    },
  ];

  const savingAction = modal === "add" ? create : update;

  return (
    <div className="min-h-screen bg-washi">
      {/* Header */}
      <div className="px-8 pt-7 pb-6 border-b-[0.5px] border-shizen-border bg-white flex items-end justify-between">
        <div>
          <p className="text-xs tracking-widest uppercase text-primary m-0 mb-1.5">
            CMS · Settings
          </p>
          <h1 className="font-shippori text-3xl text-ink m-0">
            หมวดหมู่สินค้า
          </h1>
        </div>
        <button
          onClick={() => setModal("add")}
          className="flex items-center gap-1.5 bg-ink text-washi border-none px-[18px] py-2 text-xs tracking-widest cursor-pointer"
        >
          <i className="ti ti-plus text-sm" />
          เพิ่มหมวดหมู่
        </button>
      </div>

      <div className="px-8 py-6">
        {/* Search + count */}
        <div className="flex items-center justify-between mb-4">
          <div className="relative w-[260px]">
            <i className="ti ti-search absolute left-[10px] top-1/2 -translate-y-1/2 text-sm text-ink-muted" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="ค้นหาชื่อหรือรหัส..."
              className="w-full pl-8 pr-[10px] py-[8px] text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none"
            />
          </div>
          <p className="text-xs text-ink-muted">ทั้งหมด {total} หมวดหมู่</p>
        </div>

        <DataTable
          columns={columns}
          data={categories}
          rowKey={(cat) => cat._id}
          loading={loading}
          emptyText="ยังไม่มีหมวดหมู่"
          page={page}
          total={total}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      {modal && (
        <CategoryModal
          initial={modal === "add" ? null : modal}
          saving={savingAction.loading}
          saveError={savingAction.error}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="ลบหมวดหมู่"
          message={`ต้องการลบ "${deleteTarget.name}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
          confirmLabel="ลบ"
          variant="danger"
          loading={remove.loading}
          onConfirm={handleDeleteConfirm}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
