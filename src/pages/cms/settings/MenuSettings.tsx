import { useState, useEffect, useCallback } from "react";
import { menuApi, MenuItem } from "../../../lib/api";
import CmsPageHeader from "../../../components/base/CmsPageHeader";
import DataTable, { Column } from "../../../components/base/DataTable";
import ConfirmModal from "../../../components/base/ConfirmModal";
import BaseInputField from "../../../components/base/BaseInputField";
import BaseInputDropdown from "../../../components/base/BaseInputDropdown";

type FormState = { label: string; to: string; parent: string };
const EMPTY: FormState = { label: "", to: "", parent: "" };

function MenuModal({
  mode,
  initial,
  saving,
  onSave,
  onClose,
  rootItems,
}: {
  mode: "create" | "edit";
  initial?: FormState;
  saving: boolean;
  onSave: (data: FormState) => void;
  onClose: () => void;
  rootItems: MenuItem[];
}) {
  const [form, setForm] = useState<FormState>(initial ?? EMPTY);

  const set = (k: keyof FormState, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label.trim() || !form.to.trim()) return;
    onSave(form);
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[200] bg-ink/40 backdrop-blur-sm"
      />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[201] w-[420px] bg-washi border-[0.5px] border-shizen-border shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-shizen-border">
          <p className="font-shippori text-sm text-ink m-0">
            {mode === "create" ? "เพิ่มรายการเมนูใหม่" : "แก้ไขรายการเมนู"}
          </p>
          <button
            onClick={onClose}
            className="bg-transparent border-none cursor-pointer text-ink-muted p-1"
          >
            <i className="ti ti-x text-sm" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          <BaseInputField
            field={{
              key: "label",
              label: "ชื่อเมนู",
              required: true,
              placeholder: "เช่น สินค้า, คอลเลกชัน",
            }}
            value={form.label}
            onChange={(v) => set("label", v)}
            autoFocus
          />
          <BaseInputField
            field={{
              key: "to",
              label: "ลิงก์ (path)",
              required: true,
              placeholder: "เช่น /products",
            }}
            value={form.to}
            onChange={(v) => set("to", v)}
          />
          <BaseInputDropdown
            field={{
              key: "parent",
              label: "เมนูแม่ (parent)",
              placeholder: "ไม่มี (เมนูระดับบนสุด)",
              options: [
                { value: "", label: "ไม่มี (เมนูระดับบนสุด)" },
                ...rootItems.map((m) => ({ value: m._id, label: m.label })),
              ],
            }}
            value={form.parent}
            onChange={(v) => set("parent", String(v))}
          />

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 text-sm tracking-widest uppercase bg-ink text-washi border-none cursor-pointer disabled:opacity-60"
            >
              {saving ? "..." : mode === "create" ? "สร้าง" : "บันทึก"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm bg-transparent text-ink-muted border-[0.5px] border-shizen-border cursor-pointer"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

const PAGE_SIZE = 10;

export default function MenuSettings() {
  const [items, setItems] = useState<(MenuItem & { depth: number })[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [rootItems, setRootItems] = useState<MenuItem[]>([]);

  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState<
    (MenuItem & { depth: number }) | null
  >(null);
  const [deleteItem, setDeleteItem] = useState<MenuItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "visible" | "hidden"
  >("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const loadList = useCallback(() => {
    setLoading(true);
    menuApi
      .list({
        search: debouncedSearch,
        page,
        limit: PAGE_SIZE,
        status: statusFilter,
      })
      .then((res) => {
        setItems(res.data);
        setTotal(res.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [debouncedSearch, page, statusFilter]);

  const loadRootItems = () => {
    menuApi
      .getAll()
      .then((data) => setRootItems(Array.isArray(data) ? data : []))
      .catch(() => {});
  };

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    loadRootItems();
  }, []);

  const handleCreate = async (form: FormState) => {
    setSaving(true);
    try {
      await menuApi.create({
        label: form.label,
        to: form.to,
        parent: form.parent || null,
        visible: true,
      });
      setShowCreate(false);
      loadList();
      loadRootItems();
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (form: FormState) => {
    if (!editItem) return;
    setSaving(true);
    try {
      await menuApi.update(editItem._id, {
        label: form.label,
        to: form.to,
        parent: form.parent || null,
      });
      setEditItem(null);
      loadList();
      loadRootItems();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    setDeleteLoading(true);
    try {
      await menuApi.remove(deleteItem._id);
      setDeleteItem(null);
      loadList();
      loadRootItems();
    } finally {
      setDeleteLoading(false);
    }
  };

  const toggleVisible = async (item: MenuItem) => {
    await menuApi.update(item._id, { visible: !item.visible });
    loadList();
  };

  const columns: Column<MenuItem & { depth: number }>[] = [
    {
      key: "label",
      label: "ชื่อเมนู",
      width: "1.5fr",
      render: (i) => (
        <div
          className="flex items-center gap-2"
          style={{ paddingLeft: i.depth * 20 }}
        >
          {i.depth > 0 && (
            <i className="ti ti-corner-down-right text-xs text-ink-muted shrink-0" />
          )}
          <span
            className={`text-sm text-ink ${i.depth === 0 ? "font-medium" : "font-normal"}`}
          >
            {i.label}
          </span>
        </div>
      ),
    },
    {
      key: "to",
      label: "ลิงก์",
      width: "1.5fr",
      render: (i) => (
        <span className="text-sm text-ink-muted font-mono">{i.to}</span>
      ),
    },
    {
      key: "visible",
      label: "สถานะ",
      render: (i) => (
        <button
          onClick={() => toggleVisible(i)}
          className={`text-sm px-2 py-0.5 border-none cursor-pointer ${i.visible ? "bg-green-50 text-green-700" : "bg-shizen-border text-ink-muted"}`}
        >
          {i.visible ? "แสดง" : "ซ่อน"}
        </button>
      ),
    },
    {
      key: "actions",
      label: "",
      width: "80px",
      align: "right",
      render: (i) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => setEditItem(i)}
            className="w-7 h-7 flex items-center justify-center bg-transparent border-none cursor-pointer text-ink-muted hover:text-ink hover:bg-shizen-border rounded-sm transition-colors"
          >
            <i className="ti ti-pencil text-sm" />
          </button>
          <button
            onClick={() => setDeleteItem(i)}
            className="w-7 h-7 flex items-center justify-center bg-transparent border-none cursor-pointer text-red-400 hover:text-red-600 hover:bg-red-50 rounded-sm transition-colors"
          >
            <i className="ti ti-trash text-sm" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <CmsPageHeader
        badge="CMS · Settings"
        title="จัดการเมนู"
        action={{
          label: "เพิ่มเมนู",
          icon: "ti-plus",
          onClick: () => setShowCreate(true),
        }}
      />

      <div className="px-8 py-6">
        {/* Search + filter */}
        <div className="flex items-center justify-between mb-4 gap-3">
          <div className="relative w-[260px]">
            <i className="ti ti-search absolute left-[10px] top-1/2 -translate-y-1/2 text-sm text-ink-muted" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="ค้นหาชื่อหรือลิงก์..."
              className="w-full pl-8 pr-[10px] py-[8px] text-sm border-[0.5px] border-shizen-border bg-washi text-ink outline-none"
            />
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="w-[160px]">
              <BaseInputDropdown
                field={{
                  key: "status",
                  label: "",
                  options: [
                    { value: "all", label: "ทั้งหมด" },
                    { value: "visible", label: "แสดง" },
                    { value: "hidden", label: "ซ่อน" },
                  ],
                }}
                value={statusFilter}
                onChange={(v) => {
                  setStatusFilter(v as "all" | "visible" | "hidden");
                  setPage(1);
                }}
              />
            </div>
            <span className="text-sm text-ink-muted whitespace-nowrap">
              ทั้งหมด {total} รายการ
            </span>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={items as unknown as MenuItem[]}
          rowKey={(i) => i._id}
          loading={loading}
          emptyText="ไม่พบรายการเมนู"
          page={page}
          total={total}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      {showCreate && (
        <MenuModal
          mode="create"
          saving={saving}
          onSave={handleCreate}
          onClose={() => setShowCreate(false)}
          rootItems={rootItems}
        />
      )}
      {editItem && (
        <MenuModal
          mode="edit"
          initial={{
            label: editItem.label,
            to: editItem.to,
            parent: typeof editItem.parent === "string" ? editItem.parent : "",
          }}
          saving={saving}
          onSave={handleEdit}
          onClose={() => setEditItem(null)}
          rootItems={rootItems.filter((r) => r._id !== editItem._id)}
        />
      )}
      {deleteItem && (
        <ConfirmModal
          variant="danger"
          title={`ลบเมนู "${deleteItem.label}"?`}
          message={`ลิงก์: ${deleteItem.to}`}
          confirmLabel="ลบ"
          loading={deleteLoading}
          onConfirm={handleDelete}
          onClose={() => setDeleteItem(null)}
        />
      )}
    </div>
  );
}
