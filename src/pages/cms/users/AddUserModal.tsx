import { useState } from 'react'
import { CmsRole } from '../../../hooks/useCmsUsers'
import BaseInputField from '../../../components/base/BaseInputField'
import BaseInputDropdown from '../../../components/base/BaseInputDropdown'

interface Props {
  roles: CmsRole[]
  onAdd: (data: { name: string; email: string; password: string; roleId: string }) => Promise<boolean>
  onClose: () => void
}

export default function AddUserModal({ roles, onAdd, onClose }: Props) {
  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [roleId, setRoleId]     = useState(roles[roles.length - 1]?._id ?? '')
  const [error, setError]       = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await onAdd({ name, email, password, roleId })
    if (ok) onClose()
    else setError('ไม่สามารถเพิ่มผู้ใช้ได้ อีเมลนี้อาจถูกใช้แล้ว')
  }

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] z-[200]" />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] bg-washi shadow-xl z-[201] border-[0.5px] border-shizen-border">
        <div className="flex items-center justify-between px-[22px] py-4 bg-white border-b-[0.5px] border-shizen-border">
          <p className="font-shippori text-sm text-ink m-0">เพิ่มผู้ใช้ใหม่</p>
          <button onClick={onClose} className="bg-transparent border-none cursor-pointer text-ink-muted p-1">
            <i className="ti ti-x text-sm" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-[22px] py-5 flex flex-col gap-3.5">
          <BaseInputField
            field={{ key: 'user-name', label: 'ชื่อ-นามสกุล', required: true, placeholder: 'เช่น สมชาย ดี' }}
            value={name}
            onChange={setName}
            autoFocus
          />
          <BaseInputField
            field={{ key: 'user-email', label: 'อีเมล', type: 'email', required: true, placeholder: 'user@example.com' }}
            value={email}
            onChange={setEmail}
          />
          <BaseInputField
            field={{ key: 'user-password', label: 'รหัสผ่าน', type: 'password', required: true, placeholder: 'อย่างน้อย 6 ตัวอักษร' }}
            value={password}
            onChange={setPassword}
          />
          <BaseInputDropdown
            field={{
              key: 'user-role',
              label: 'บทบาท',
              options: roles.map(r => ({ value: r._id, label: r.name })),
              placeholder: 'เลือกบทบาท',
            }}
            value={roleId}
            onChange={v => setRoleId(String(v))}
          />
          {error && <p className="text-xs text-red-600 m-0">{error}</p>}
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              className="flex-1 py-[9px] text-xs tracking-widest uppercase bg-ink text-washi border-0 cursor-pointer"
            >
              เพิ่มผู้ใช้
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-[9px] text-xs bg-transparent text-ink-muted cursor-pointer border-[0.5px] border-shizen-border"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
