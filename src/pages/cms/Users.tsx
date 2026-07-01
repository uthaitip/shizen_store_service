import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCmsUsers, CmsUser } from "../../hooks/useCmsUsers";
import { RoleBadge, StatusBadge } from "./users/UserBadges";
import BaseInputField from "../../components/base/BaseInputField";
import BaseInputDropdown from "../../components/base/BaseInputDropdown";
import DataTable, { Column } from "../../components/base/DataTable";
import CmsPageHeader from "../../components/base/CmsPageHeader";
import ConfirmModal from "../../components/base/ConfirmModal";

export default function CmsUsers() {
  const {
    users,
    roles,
    loading,
    total,
    page,
    setPage,
    search,
    setSearch,
    filterRole,
    setFilterRole,
    sortBy,
    sortDir,
    toggleSort,
    updateStatus,
    limit,
  } = useCmsUsers();

  const navigate = useNavigate();
  const [statusUser, setStatusUser] = useState<CmsUser | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const handleStatusConfirm = async () => {
    if (!statusUser) return;
    setStatusLoading(true);
    try {
      await updateStatus(
        statusUser._id,
        statusUser.status === "banned" ? "active" : "banned",
      );
      setStatusUser(null);
    } finally {
      setStatusLoading(false);
    }
  };

  const columns: Column<CmsUser>[] = [
    {
      key: "name",
      label: "ผู้ใช้",
      width: "2fr",
      render: (u) => (
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-medium text-ink">{u?.name}</span>
        </div>
      ),
    },
    {
      key: "email",
      label: "อีเมล",
      width: "2fr",
      render: (u) => <span className="text-sm text-ink-muted">{u.email}</span>,
    },
    {
      key: "role",
      label: "บทบาท",
      render: (u) => <RoleBadge name={u.role.name} />,
    },
    {
      key: "status",
      label: "สถานะ",
      render: (u) => <StatusBadge status={u.status} />,
    },
    {
      key: "createdAt",
      label: "วันที่สมัคร",
      sortKey: "createdAt",
      render: (u) => (
        <span className="text-sm text-ink-muted">
          {new Date(u.createdAt).toLocaleDateString("th-TH", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      width: "80px",
      align: "right",
      render: (u) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            title="แก้ไขผู้ใช้"
            onClick={() => navigate(`/cms/users/${u._id}/edit`)}
            className="w-7 h-7 flex items-center justify-center bg-transparent border-none cursor-pointer text-ink-muted hover:text-ink hover:bg-shizen-border rounded-sm transition-colors"
          >
            <i className="ti ti-pencil text-sm" />
          </button>
          {!u.isSystem && (
            <button
              title={u.status === "banned" ? "ปลดระงับบัญชี" : "ระงับบัญชี"}
              onClick={() => setStatusUser(u)}
              className={`w-7 h-7 flex items-center justify-center bg-transparent border-none cursor-pointer rounded-sm transition-colors ${
                u.status === "banned"
                  ? "text-green-700 hover:bg-green-50"
                  : "text-red-600 hover:bg-red-50"
              }`}
            >
              <i
                className={`ti ${u.status === "banned" ? "ti-circle-check" : "ti-ban"} text-sm`}
              />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <CmsPageHeader
        badge="CMS · Users"
        title={`ผู้ใช้ทั้งหมด (${total})`}
        action={{
          label: "เพิ่มผู้ใช้",
          icon: "ti-plus",
          onClick: () => navigate("/cms/users/create"),
        }}
      />

      <div className="p-8">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-[220px]">
            <BaseInputField
              field={{
                key: "search",
                prefixIcon: "ti-search",
                placeholder: "ค้นหาชื่อ / อีเมล...",
              }}
              value={search}
              onChange={setSearch}
            />
          </div>
          <div className="w-[180px]">
            <BaseInputDropdown
              field={{
                key: "filter-role",
                label: "",
                placeholder: "บทบาท: ทั้งหมด",
                options: [
                  { value: "all", label: "ทั้งหมด" },
                  ...roles.map((r) => ({ value: r._id, label: r.name })),
                ],
              }}
              value={filterRole}
              onChange={(v) => setFilterRole(String(v))}
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={users}
          rowKey={(u) => u._id}
          loading={loading}
          emptyText="ไม่พบผู้ใช้"
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={toggleSort}
          page={page}
          total={total}
          pageSize={limit}
          onPageChange={setPage}
        />
      </div>

      {statusUser && (
        <ConfirmModal
          variant={statusUser.status === "banned" ? "success" : "danger"}
          title={
            statusUser.status === "banned" ? "ปลดระงับบัญชี?" : "ระงับบัญชี?"
          }
          message={`${statusUser.name} (${statusUser.email})`}
          confirmLabel={statusUser.status === "banned" ? "ปลดระงับ" : "ระงับ"}
          loading={statusLoading}
          onConfirm={handleStatusConfirm}
          onClose={() => setStatusUser(null)}
        />
      )}
    </div>
  );
}
