import { useState, useEffect } from "react";
import { useCmsRoles } from "../../hooks/useCmsRoles";
import { useFetch, useAction } from "../../lib/apiFetch";
import { menuApi, roleApi, type CmsRole, type MenuItem } from "../../lib/api";
import ConfirmModal from "../../components/base/ConfirmModal";

interface Permission {
  id: string;
  label: string;
  group: string;
}

const PERMISSIONS: Permission[] = [
  { id: "view_dashboard", group: "แดชบอร์ด", label: "ดูแดชบอร์ด" },
  { id: "view_orders", group: "ออเดอร์", label: "ดูออเดอร์" },
  { id: "update_order_status", group: "ออเดอร์", label: "เปลี่ยนสถานะออเดอร์" },
  { id: "view_products", group: "สินค้า", label: "ดูสินค้า" },
  { id: "add_products", group: "สินค้า", label: "เพิ่มสินค้า" },
  { id: "edit_products", group: "สินค้า", label: "แก้ไขสินค้า" },
  { id: "delete_products", group: "สินค้า", label: "ลบสินค้า" },
  { id: "adjust_stock", group: "สินค้า", label: "ปรับสต็อก" },
  { id: "view_users", group: "ผู้ใช้", label: "ดูรายชื่อผู้ใช้" },
  { id: "edit_user_role", group: "ผู้ใช้", label: "แก้ไขบทบาทผู้ใช้" },
  { id: "view_roles", group: "บทบาท", label: "ดูบทบาท" },
  { id: "manage_roles", group: "บทบาท", label: "จัดการบทบาท" },
  { id: "view_categories", group: "หมวดหมู่", label: "ดูหมวดหมู่" },
  { id: "manage_categories", group: "หมวดหมู่", label: "จัดการหมวดหมู่" },
];

const GROUPS = [...new Set(PERMISSIONS.map((p) => p.group))];

function toCode(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 50);
}

interface RoleModalProps {
  mode: "create" | "edit";
  initial?: { name: string; description: string };
  saving: boolean;
  onSave: (data: { name: string; code?: string; description: string }) => void;
  onClose: () => void;
}

function RoleModal({ mode, initial, saving, onSave, onClose }: RoleModalProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [code, setCode] = useState("");
  const [codeEdited, setCodeEdited] = useState(false);
  const [description, setDescription] = useState(initial?.description ?? "");

  useEffect(() => {
    if (mode === "create" && !codeEdited) {
      setCode(toCode(name));
    }
  }, [name, codeEdited, mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (mode === "create" && !code.trim()) return;
    onSave({
      name: name.trim(),
      code: code.trim(),
      description: description.trim(),
    });
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-ink/40 backdrop-blur-sm z-[200]"
      />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] bg-washi border-[0.5px] border-shizen-border shadow-[0_20px_60px_rgba(0,0,0,0.15)] z-[201]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-shizen-border bg-white">
          <p className="font-shippori text-sm text-ink m-0">
            {mode === "create" ? "เพิ่มบทบาทใหม่" : "แก้ไขบทบาท"}
          </p>
          <button
            onClick={onClose}
            className="bg-transparent border-none cursor-pointer text-ink-muted p-1"
          >
            <i className="ti ti-x text-sm" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-[14px]">
          <div>
            <label className="block text-xs  uppercase text-ink-muted mb-[6px]">
              ชื่อบทบาท *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none box-border"
              autoFocus
              placeholder="เช่น Editor, Warehouse"
            />
          </div>
          {mode === "create" && (
            <div>
              <label className="block text-xs  uppercase text-ink-muted mb-[6px]">
                Code *
              </label>
              <input
                required
                value={code}
                onChange={(e) => {
                  setCode(
                    e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                  );
                  setCodeEdited(true);
                }}
                className="w-full px-3 py-2 text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none box-border"
                placeholder="เช่น editor, warehouse_staff"
              />
              <p className="text-xs text-ink-muted m-0 mt-1">
                ตัวเล็ก, ตัวเลข และ _ เท่านั้น
              </p>
            </div>
          )}
          <div>
            <label className="block text-xs  uppercase text-ink-muted mb-[6px]">
              คำอธิบาย
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs border-[0.5px] border-shizen-border bg-washi text-ink outline-none box-border"
              placeholder="อธิบายหน้าที่ของบทบาทนี้"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 py-[9px] text-xs tracking-widest uppercase bg-ink text-washi border-none ${saving ? "cursor-not-allowed opacity-65" : "cursor-pointer"}`}
            >
              {saving ? "..." : mode === "create" ? "สร้าง" : "บันทึก"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-[9px] text-xs bg-transparent text-ink-muted border-[0.5px] border-shizen-border cursor-pointer"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

export default function CmsRoles() {
  const { roles, loading, refetch, create, update, remove } = useCmsRoles();
  const { data: menuData } = useFetch(() => menuApi.getAll(), []);
  const allMenus: MenuItem[] = menuData ?? [];
  const updateMenusAction = useAction((id: string, menuIds: string[]) =>
    roleApi.updateMenus(id, menuIds),
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingPerms, setPendingPerms] = useState<string[] | null>(null);
  const [pendingMenus, setPendingMenus] = useState<string[] | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [editingRole, setEditingRole] = useState<CmsRole | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsRole | null>(null);

  useEffect(() => {
    if (!loading && roles.length > 0 && !selectedId) {
      setSelectedId(roles[0]._id);
    }
  }, [loading, roles, selectedId]);

  const handleSelectRole = (id: string) => {
    setSelectedId(id);
    setPendingPerms(null);
    setPendingMenus(null);
  };

  const selected = roles.find((r) => r._id === selectedId) ?? null;

  const activePerms = pendingPerms ?? selected?.permissions ?? [];

  const togglePermission = (permId: string) => {
    if (!selected || selected.isSystem) return;
    const current = pendingPerms ?? selected.permissions;
    const has = current.includes(permId);
    setPendingPerms(
      has ? current.filter((p) => p !== permId) : [...current, permId],
    );
  };

  const toggleGroup = (group: string) => {
    if (!selected || selected.isSystem) return;
    const groupIds = PERMISSIONS.filter((p) => p.group === group).map(
      (p) => p.id,
    );
    const current = pendingPerms ?? selected.permissions;
    const allChecked = groupIds.every((id) => current.includes(id));
    setPendingPerms(
      allChecked
        ? current.filter((p) => !groupIds.includes(p))
        : [...new Set([...current, ...groupIds])],
    );
  };

  const handleSavePerms = async () => {
    if (!selected || pendingPerms === null) return;
    const res = await update.execute(selected._id, {
      permissions: pendingPerms,
    });
    if (res) {
      setPendingPerms(null);
      refetch();
    }
  };

  const activeMenuIds =
    pendingMenus ?? selected?.menus?.map((m) => m._id) ?? [];

  const toggleMenu = (menuId: string) => {
    const current = pendingMenus ?? selected?.menus?.map((m) => m._id) ?? [];
    const has = current.includes(menuId);
    setPendingMenus(
      has ? current.filter((id) => id !== menuId) : [...current, menuId],
    );
  };

  const handleSaveMenus = async () => {
    if (!selected || pendingMenus === null) return;
    const res = await updateMenusAction.execute(selected._id, pendingMenus);
    if (res) {
      setPendingMenus(null);
      refetch();
    }
  };

  const handleCreate = async (data: {
    name: string;
    code?: string;
    description: string;
  }) => {
    const res = await create.execute({
      name: data.name,
      code: data.code!,
      description: data.description,
    });
    if (res) {
      setShowCreate(false);
      refetch();
      setSelectedId((res as unknown as CmsRole)._id);
    }
  };

  const handleEdit = async (data: { name: string; description: string }) => {
    if (!editingRole) return;
    const res = await update.execute(editingRole._id, {
      name: data.name,
      description: data.description,
    });
    if (res) {
      setEditingRole(null);
      refetch();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await remove.execute(deleteTarget._id);
    if (res !== null || !remove.error) {
      setDeleteTarget(null);
      setPendingPerms(null);
      setSelectedId(null);
      refetch();
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="px-8 pt-7 pb-6 border-b border-shizen-border bg-white">
        <p className="text-xs tracking-widest uppercase text-primary m-0 mb-[6px]">
          CMS · Roles
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <h1 className="font-shippori text-3xl text-ink m-0">
              บทบาท & สิทธิ์
            </h1>
            <span className="text-xs text-ink-muted">
              {roles.length} บทบาท
            </span>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-[18px] py-[9px] text-xs tracking-widest uppercase bg-ink text-washi border-none cursor-pointer"
          >
            <i className="ti ti-plus text-sm" />
            เพิ่มบทบาท
          </button>
        </div>
      </div>

      <div
        className="grid min-h-[calc(100vh-113px)]"
        style={{ gridTemplateColumns: "240px 1fr" }}
      >
        {/* ── Role list sidebar ── */}
        <div className="border-r border-shizen-border bg-white py-4">
          {loading ? (
            <p className="text-xs text-ink-muted px-5">กำลังโหลด...</p>
          ) : (
            <>
              <p className="text-xs tracking-widest uppercase text-ink-muted m-0 mb-2 px-5">
                บทบาททั้งหมด
              </p>
              {roles.map((role) => {
                const isActive = role._id === selectedId;
                return (
                  <div
                    key={role._id}
                    onClick={() => handleSelectRole(role._id)}
                    className={`px-5 py-3 cursor-pointer transition-all duration-[120ms] border-l-2 ${
                      isActive
                        ? "bg-washi border-ink"
                        : "bg-transparent border-transparent hover:bg-washi"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-[2px]">
                      <span
                        className={`text-xs ${isActive ? "font-medium text-ink" : "font-normal text-ink-muted"}`}
                      >
                        {role.name}
                      </span>
                      {role.isSystem && (
                        <span className="text-xs tracking-widest px-[5px] py-[1px] bg-shizen-border text-ink-muted">
                          SYSTEM
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted m-0 whitespace-nowrap overflow-hidden text-ellipsis">
                      {role.permissions.length} สิทธิ์
                    </p>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* ── Permission editor panel ── */}
        <div className="px-8 py-7">
          {!selected ? (
            <p className="text-xs text-ink-muted">
              {loading ? "กำลังโหลด..." : "เลือกบทบาท"}
            </p>
          ) : (
            <>
              {/* Role header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center gap-[10px] mb-1">
                    <h2 className="font-shippori text-xl text-ink m-0">
                      {selected.name}
                    </h2>
                    {selected.isSystem && (
                      <span className="text-xs tracking-widest px-[7px] py-[2px] bg-ink text-primary">
                        SYSTEM
                      </span>
                    )}
                    {selected.code && (
                      <span className="text-xs tracking-widest px-[7px] py-[2px] bg-washi border-[0.5px] border-shizen-border text-ink-muted font-mono">
                        {selected.code}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink-muted m-0">
                    {selected.description || "—"}
                  </p>
                  {selected.isSystem && (
                    <p className="text-xs text-primary m-0 mt-[6px] flex items-center gap-1">
                      <i className="ti ti-lock text-xs" />
                      บทบาท System ไม่สามารถแก้ไขสิทธิ์ได้
                    </p>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2">
                  {/* Save menus button */}
                  {pendingMenus !== null && (
                    <button
                      onClick={handleSaveMenus}
                      disabled={updateMenusAction.loading}
                      className={`text-xs px-[14px] py-[6px] bg-primary border-none text-white tracking-widest ${updateMenusAction.loading ? "cursor-not-allowed opacity-65" : "cursor-pointer"}`}
                    >
                      {updateMenusAction.loading ? "..." : "บันทึกเมนู"}
                    </button>
                  )}
                  {/* Save permissions button — shown only when there are pending changes */}
                  {pendingPerms !== null && !selected.isSystem && (
                    <button
                      onClick={handleSavePerms}
                      disabled={update.loading}
                      className={`text-xs px-[14px] py-[6px] bg-ink border-none text-washi tracking-widest ${update.loading ? "cursor-not-allowed opacity-65" : "cursor-pointer"}`}
                    >
                      {update.loading ? "..." : "บันทึกสิทธิ์"}
                    </button>
                  )}

                  {/* Edit name/description */}
                  <button
                    onClick={() => setEditingRole(selected)}
                    className="text-xs px-[14px] py-[6px] bg-transparent border-[0.5px] border-shizen-border text-ink-muted cursor-pointer flex items-center gap-[6px] hover:border-ink hover:text-ink transition-colors"
                  >
                    <i className="ti ti-pencil text-sm" />
                    แก้ไข
                  </button>

                  {/* Delete — only for non-system roles */}
                  {!selected.isSystem && (
                    <button
                      onClick={() => setDeleteTarget(selected)}
                      className="text-xs px-[14px] py-[6px] bg-transparent border-[0.5px] border-shizen-border text-ink-muted cursor-pointer flex items-center gap-[6px] hover:border-red-500 hover:text-red-500 transition-colors"
                    >
                      <i className="ti ti-trash text-sm" />
                      ลบบทบาท
                    </button>
                  )}
                </div>
              </div>

              {/* Menu section */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs tracking-widest uppercase text-ink-muted m-0">
                    เมนูที่บทบาทนี้เห็นได้
                  </p>
                  {activeMenuIds.length > 0 && (
                    <span className="text-xs text-ink-muted">
                      {activeMenuIds.length} รายการ
                    </span>
                  )}
                </div>
                <div className="border-[0.5px] border-shizen-border bg-white">
                  {allMenus.length === 0 ? (
                    <p className="text-xs text-ink-muted px-4 py-3 m-0">
                      ยังไม่มีเมนู
                    </p>
                  ) : (
                    allMenus.map((menu, idx) => {
                      const checked = activeMenuIds.includes(menu._id);
                      return (
                        <div
                          key={menu._id}
                          onClick={() => toggleMenu(menu._id)}
                          className={`flex items-center gap-3 px-4 py-[10px] cursor-pointer hover:bg-washi ${idx < allMenus.length - 1 ? "border-b border-shizen-border" : ""}`}
                        >
                          <div
                            className={`w-[15px] h-[15px] flex items-center justify-center shrink-0 ${checked ? "bg-ink border-[1.5px] border-ink" : "bg-transparent border-[1.5px] border-shizen-border"}`}
                          >
                            {checked && (
                              <i className="ti ti-check text-xs text-washi" />
                            )}
                          </div>
                          <span
                            className={`text-xs flex-1 ${checked ? "text-ink" : "text-ink-muted"}`}
                          >
                            {menu.label}
                          </span>
                          <span className="text-xs text-ink-muted font-mono">
                            {menu.to}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
                <p className="text-xs text-ink-muted m-0 mt-1.5">
                  ถ้าไม่เลือกเลย = ใช้การกรองแบบ permission/requireLogin
                  ของแต่ละเมนูแทน
                </p>
              </div>

              {/* Permission groups */}
              <div className="flex flex-col gap-4">
                {GROUPS.map((group) => {
                  const groupPerms = PERMISSIONS.filter(
                    (p) => p.group === group,
                  );
                  const checkedCount = groupPerms.filter((p) =>
                    activePerms.includes(p.id),
                  ).length;
                  const allChecked = checkedCount === groupPerms.length;
                  const someChecked = checkedCount > 0 && !allChecked;

                  return (
                    <div
                      key={group}
                      className="border-[0.5px] border-shizen-border bg-white"
                    >
                      {/* Group header */}
                      <div
                        className={`flex items-center justify-between px-4 py-3 border-b border-shizen-border bg-washi ${selected.isSystem ? "cursor-default" : "cursor-pointer"}`}
                        onClick={() => toggleGroup(group)}
                      >
                        <div className="flex items-center gap-[10px]">
                          <div
                            className={`w-4 h-4 flex items-center justify-center shrink-0 ${allChecked ? "bg-ink border-[1.5px] border-ink" : "bg-transparent"} ${!allChecked && someChecked ? "border-[1.5px] border-ink-muted" : ""} ${!allChecked && !someChecked ? "border-[1.5px] border-shizen-border" : ""} ${selected.isSystem ? "opacity-40" : ""}`}
                          >
                            {allChecked && (
                              <i className="ti ti-check text-xs text-washi" />
                            )}
                            {someChecked && (
                              <div className="w-2 h-[1.5px] bg-ink-muted" />
                            )}
                          </div>
                          <span className="text-xs font-medium text-ink tracking-wider">
                            {group}
                          </span>
                        </div>
                        <span className="text-xs text-ink-muted">
                          {checkedCount}/{groupPerms.length}
                        </span>
                      </div>

                      {/* Permission rows */}
                      {groupPerms.map((perm) => {
                        const checked = activePerms.includes(perm.id);
                        return (
                          <div
                            key={perm.id}
                            onClick={() => togglePermission(perm.id)}
                            className={`flex items-center gap-3 px-4 py-[10px] border-b border-shizen-border ${selected.isSystem ? "cursor-default" : "cursor-pointer hover:bg-washi"}`}
                          >
                            <div
                              className={`w-[15px] h-[15px] flex items-center justify-center shrink-0 ${checked ? "bg-ink border-[1.5px] border-ink" : "bg-transparent border-[1.5px] border-shizen-border"} ${selected.isSystem ? "opacity-50" : ""}`}
                            >
                              {checked && (
                                <i className="ti ti-check text-xs text-washi" />
                              )}
                            </div>
                            <span
                              className={`text-xs ${checked ? "text-ink" : "text-ink-muted"}`}
                            >
                              {perm.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create modal */}
      {showCreate && (
        <RoleModal
          mode="create"
          saving={create.loading}
          onSave={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}

      {/* Edit modal */}
      {editingRole && (
        <RoleModal
          mode="edit"
          initial={{
            name: editingRole.name,
            description: editingRole.description,
          }}
          saving={update.loading}
          onSave={handleEdit}
          onClose={() => setEditingRole(null)}
        />
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmModal
          title={`ลบบทบาท "${deleteTarget.name}"?`}
          message="การลบบทบาทนี้ไม่สามารถเรียกคืนได้ ผู้ใช้ที่มีบทบาทนี้อาจได้รับผลกระทบ"
          confirmLabel="ลบบทบาท"
          variant="danger"
          loading={remove.loading}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
