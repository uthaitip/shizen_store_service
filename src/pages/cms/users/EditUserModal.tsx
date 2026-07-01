import { useState } from 'react'
import { CmsUser, CmsRole } from '../../../hooks/useCmsUsers'
import BaseInputDropdown from '../../../components/base/BaseInputDropdown'

interface Props {
  user: CmsUser
  roles: CmsRole[]
  onSave: (userId: string, roleId: string) => Promise<void>
  onClose: () => void
}

export default function EditUserModal({ user, roles, onSave, onClose }: Props) {
  const [roleId, setRoleId] = useState(user.role._id)
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    if (roleId === user.role._id) { onClose(); return }
    setLoading(true)
    try {
      await onSave(user._id, roleId)
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] z-[200]" />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] bg-white z-[201] border-[0.5px] border-shizen-border shadow-[0_20px_60px_rgba(0,0,0,0.15)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-washi border-b-[0.5px] border-shizen-border">
          <p className="font-shippori text-sm text-ink m-0">แก้ไขผู้ใช้</p>
          <button onClick={onClose} className="bg-transparent border-none cursor-pointer text-ink-muted p-1">
            <i className="ti ti-x text-sm" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-4">
          {/* User info */}
          <div className="flex items-center gap-3 pb-4 border-b-[0.5px] border-shizen-border">
            <div className="w-9 h-9 rounded-full bg-ink flex items-center justify-center text-washi text-xs font-semibold flex-shrink-0">
              {user.initials}
            </div>
            <div>
              <p className="text-xs font-medium text-ink m-0">{user.name}</p>
              <p className="text-xs text-ink-muted m-0">{user.email}</p>
            </div>
          </div>

          <BaseInputDropdown
            field={{
              key: 'edit-role',
              label: 'บทบาท',
              options: roles.map(r => ({ value: r._id, label: r.name })),
              placeholder: 'เลือกบทบาท',
            }}
            value={roleId}
            onChange={v => setRoleId(String(v))}
          />

          <div className="flex gap-2 pt-1">
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 py-[9px] text-xs tracking-widest uppercase bg-ink text-washi border-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
            <button
              onClick={onClose}
              className="px-5 py-[9px] text-xs bg-transparent text-ink-muted cursor-pointer border-[0.5px] border-shizen-border"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
