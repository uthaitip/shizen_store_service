import { useState } from "react";
import { useFetch, useAction } from "../../../lib/apiFetch";
import {
  menuApi,
  roleApi,
  type MenuItem,
  type CmsRole,
} from "../../../lib/api";
import CmsPageHeader from "../../../components/base/CmsPageHeader";
import DataTable, { Column } from "../../../components/base/DataTable";

function MenuPickerModal({
  role,
  allMenus,
  saving,
  onSave,
  onClose,
}: {
  role: CmsRole;
  allMenus: MenuItem[];
  saving: boolean;
  onSave: (menuIds: string[]) => void;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<Set<string>>(
    new Set((role.menus ?? []).map((m) => m._id)),
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allChecked =
    allMenus.length > 0 && allMenus.every((m) => selected.has(m._id));

  const toggleAll = () => {
    if (allChecked) setSelected(new Set());
    else setSelected(new Set(allMenus.map((m) => m._id)));
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[200] bg-ink/40 backdrop-blur-sm"
      />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[201] w-[440px] max-h-[80vh] bg-washi border-[0.5px] border-shizen-border shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-shizen-border shrink-0">
          <div>
            <p className="text-xs uppercase text-ink-muted m-0 mb-0.5">
              สิทธิ์เมนู
            </p>
            <p className="font-shippori text-sm text-ink m-0">{role.name}</p>
          </div>
          <button
            onClick={onClose}
            className="bg-transparent border-none cursor-pointer text-ink-muted p-1"
          >
            <i className="ti ti-x text-sm" />
          </button>
        </div>

        <div
          onClick={toggleAll}
          className="flex items-center gap-3 px-5 py-3 border-b border-shizen-border bg-washi cursor-pointer hover:bg-shizen-border/40 transition-colors shrink-0"
        >
          <div
            className={`w-4 h-4 flex items-center justify-center border-2 shrink-0 ${allChecked ? "bg-ink border-ink" : "bg-transparent border-shizen-border"}`}
          >
            {allChecked && <i className="ti ti-check text-xs text-washi" />}
          </div>
          <span className="text-xs tracking-widest uppercase text-ink-muted">
            เลือกทั้งหมด
          </span>
        </div>

        <div className="overflow-y-auto flex-1">
          {allMenus.length === 0 ? (
            <p className="text-sm text-ink-muted px-5 py-8 text-center m-0">
              ยังไม่มีเมนู
            </p>
          ) : (
            allMenus.map((menu, idx) => {
              const checked = selected.has(menu._id);
              return (
                <div
                  key={menu._id}
                  onClick={() => toggle(menu._id)}
                  className={`flex items-center gap-3 px-5 py-3 cursor-pointer hover:bg-washi transition-colors ${idx < allMenus.length - 1 ? "border-b border-shizen-border" : ""}`}
                >
                  <div
                    className={`w-4 h-4 flex items-center justify-center border-2 shrink-0 ${checked ? "bg-ink border-ink" : "bg-transparent border-shizen-border"}`}
                  >
                    {checked && (
                      <i className="ti ti-check text-xs text-washi" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm m-0 ${checked ? "text-ink font-medium" : "text-ink-muted"}`}
                    >
                      {menu.label}
                    </p>
                    <p className="text-xs font-mono text-ink-muted m-0">
                      {menu.to}
                    </p>
                  </div>
                  {!menu.visible && (
                    <span className="text-xs tracking-widest uppercase px-1.5 py-px bg-shizen-border text-ink-muted shrink-0">
                      ซ่อน
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between px-5 py-4 border-t border-shizen-border bg-white shrink-0">
          <span className="text-xs text-ink-muted">
            {selected.size > 0
              ? `เลือก ${selected.size} เมนู`
              : "ไม่ได้เลือก = ใช้ permission/requireLogin ของเมนู"}
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm bg-transparent text-ink-muted border-[0.5px] border-shizen-border cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              onClick={() => onSave([...selected])}
              disabled={saving}
              className="px-4 py-2 text-sm tracking-widest uppercase bg-ink text-washi border-none cursor-pointer disabled:opacity-50"
            >
              {saving ? "..." : "บันทึก"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function RoleMenuMatrix() {
  const {
    data: rolesData,
    loading,
    refetch,
  } = useFetch(() => roleApi.list(), []);
  const { data: menusData } = useFetch(() => menuApi.getAll(), []);

  const roles: CmsRole[] =
    (rolesData as { data: CmsRole[] } | null)?.data ?? [];
  const allMenus: MenuItem[] = menusData ?? [];

  const [editRole, setEditRole] = useState<CmsRole | null>(null);
  const saveAction = useAction((id: string, menuIds: string[]) =>
    roleApi.updateMenus(id, menuIds),
  );

  const handleSave = async (menuIds: string[]) => {
    if (!editRole) return;
    const res = await saveAction.execute(editRole._id, menuIds);
    if (res) {
      setEditRole(null);
      refetch();
    }
  };

  const menuLabel = (role: CmsRole) => {
    const count = role.menus?.length ?? 0;
    if (count === 0)
      return (
        <span className="text-xs text-ink-muted italic">
          ใช้ permission เมนู
        </span>
      );
    return (
      <div className="flex flex-wrap gap-1">
        {(role.menus ?? []).map((m) => (
          <span
            key={m._id}
            className="text-xs px-2 py-0.5 bg-shizen-border text-ink-muted"
          >
            {m.label}
          </span>
        ))}
      </div>
    );
  };

  const columns: Column<CmsRole>[] = [
    {
      key: "name",
      label: "บทบาท",
      width: "160px",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-ink m-0">{r.name}</p>
          {r.isSystem && (
            <span className="text-xs tracking-widest px-1.5 py-px bg-ink text-primary">
              SYSTEM
            </span>
          )}
        </div>
      ),
    },
    {
      key: "menus",
      label: "เมนูที่เห็นได้",
      width: "1fr",
      render: (r) => menuLabel(r),
    },
    {
      key: "actions",
      label: "",
      width: "80px",
      align: "right",
      render: (r) => (
        <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setEditRole(r)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs tracking-widest uppercase bg-transparent border-[0.5px] border-shizen-border text-ink-muted cursor-pointer hover:border-ink hover:text-ink transition-colors"
          >
            <i className="ti ti-menu-2 text-xs" />
            จัดการ
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <CmsPageHeader badge="CMS · Settings" title="สิทธิ์เมนูตามบทบาท" />

      <div className="p-8">
        <DataTable
          columns={columns}
          data={roles}
          rowKey={(r) => r._id}
          loading={loading}
          emptyText="ยังไม่มีบทบาท"
          onRowClick={(r) => setEditRole(r)}
        />
      </div>

      {editRole && (
        <MenuPickerModal
          role={editRole}
          allMenus={allMenus}
          saving={saveAction.loading}
          onSave={handleSave}
          onClose={() => setEditRole(null)}
        />
      )}
    </div>
  );
}
