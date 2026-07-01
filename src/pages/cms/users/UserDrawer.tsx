import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CmsUser, CmsRole } from '../../../hooks/useCmsUsers'
import { Avatar, StatusBadge } from './UserBadges'
import BaseInputDropdown from '../../../components/base/BaseInputDropdown'

interface Props {
  user: CmsUser
  roles: CmsRole[]
  onRoleChange: (id: string, roleId: string) => Promise<void>
  onStatusChange: (id: string, status: 'active' | 'banned') => Promise<void>
  onClose: () => void
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center mb-2.5">
      <span className="text-xs text-ink-muted">{label}</span>
      <span className="text-xs text-ink">{value}</span>
    </div>
  )
}

function SectionLabel({ children }: { children: string }) {
  return <p className="text-xs tracking-widest uppercase text-ink-muted mb-3.5">{children}</p>
}

function Divider() {
  return <div className="my-[22px] h-[0.5px] bg-shizen-border" />
}

export default function UserDrawer({ user, roles, onRoleChange, onStatusChange, onClose }: Props) {
  const [pendingRole, setPendingRole] = useState(user.role._id)

  const isAdmin  = user.role.name === 'Admin'
  const isSystem = !!user.isSystem
  const isBanned = user.status === 'banned'

  const date = new Date(user.createdAt).toLocaleDateString('th-TH', {
    year: 'numeric', month: 'short', day: 'numeric',
  })

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <div className="flex items-start justify-between px-[22px] py-5 bg-white border-b-[0.5px] border-shizen-border flex-shrink-0">
        <div className="flex items-center gap-3.5">
          <Avatar initials={user.initials} isAdmin={isAdmin} large />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <p className="text-sm font-medium text-ink m-0 whitespace-nowrap">{user.name}</p>
              {isSystem && (
                <span className="text-xs tracking-widest px-[5px] py-px bg-ink text-primary flex-shrink-0">
                  SYSTEM
                </span>
              )}
            </div>
            <p className="text-xs text-ink-muted m-0 truncate">{user.email}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="bg-transparent border-none cursor-pointer text-ink-muted p-1 flex-shrink-0 ml-2 -mt-0.5"
        >
          <i className="ti ti-x text-base" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-[22px]">

        <SectionLabel>ข้อมูลทั่วไป</SectionLabel>
        <Row label="วันที่สมัคร" value={date} />
        <Row label="สถานะ" value={<StatusBadge status={user.status} />} />
        <Row label="ออเดอร์ทั้งหมด" value={user.orderCount ? `${user.orderCount} รายการ` : '—'} />

        <Divider />

        <SectionLabel>บทบาท</SectionLabel>
        {isSystem ? (
          <p className="text-xs text-ink-muted flex items-center gap-1.5 m-0">
            <i className="ti ti-lock text-xs text-primary" />
            System user ไม่สามารถเปลี่ยนบทบาทได้
          </p>
        ) : (
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <BaseInputDropdown
                field={{
                  key: 'drawer-role',
                  label: '',
                  options: roles.map(r => ({ value: r._id, label: r.name })),
                  placeholder: 'เลือกบทบาท',
                }}
                value={pendingRole}
                onChange={v => setPendingRole(String(v))}
              />
            </div>
            <button
              onClick={() => onRoleChange(user._id, pendingRole)}
              disabled={pendingRole === user.role._id}
              className={[
                'px-3.5 py-[7px] text-xs tracking-widest border-none flex-shrink-0',
                pendingRole === user.role._id
                  ? 'bg-shizen-border text-ink-muted cursor-not-allowed'
                  : 'bg-ink text-washi cursor-pointer',
              ].join(' ')}
            >
              บันทึก
            </button>
          </div>
        )}

        <Divider />

        <SectionLabel>การดำเนินการ</SectionLabel>
        <div className="flex flex-col gap-2">
          {!isSystem && (
            <button
              onClick={() => onStatusChange(user._id, isBanned ? 'active' : 'banned')}
              className={[
                'flex items-center gap-2 w-full px-3.5 py-[9px] text-xs tracking-widest bg-transparent cursor-pointer',
                isBanned
                  ? 'text-green-800 border-[0.5px] border-[#16A34A]'
                  : 'text-red-800 border-[0.5px] border-[#DC2626]',
              ].join(' ')}
            >
              <i className={`ti ${isBanned ? 'ti-circle-check' : 'ti-ban'} text-sm`} />
              {isBanned ? 'ปลดระงับบัญชี' : 'ระงับบัญชี'}
            </button>
          )}
          <Link
            to="/cms/orders"
            className="flex items-center gap-2 w-full px-3.5 py-[9px] text-xs tracking-widest bg-transparent no-underline text-ink-muted box-border border-[0.5px] border-shizen-border"
          >
            <i className="ti ti-package text-sm" />
            ดูออเดอร์ทั้งหมด ({user.orderCount ?? 0})
          </Link>
        </div>
      </div>
    </div>
  )
}
