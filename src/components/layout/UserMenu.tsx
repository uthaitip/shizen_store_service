import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { User } from '../../types'

export default function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { logout } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const handleLogout = () => {
    setOpen(false)
    logout()
    navigate('/')
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all duration-150 cursor-pointer bg-transparent ${open ? 'border-shizen-border bg-white' : 'border-transparent'} hover:border-shizen-border hover:bg-white`}
      >
        <div className="w-7 h-7 rounded-full bg-ink flex items-center justify-center text-washi text-xs font-semibold shrink-0">
          {user.initials}
        </div>
        <span className="text-sm font-medium text-ink">{user.name}</span>
        <i className={`ti ti-chevron-down text-sm text-ink-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-[calc(100%+8px)] right-0 w-52 bg-washi border border-shizen-border rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="flex items-center gap-2.5 px-3.5 py-3 border-b border-shizen-border">
            <div className="w-8 h-8 rounded-full bg-ink shrink-0 flex items-center justify-center text-washi text-xs font-semibold">
              {user.initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-ink truncate">{user.name}</p>
              <p className="text-xs text-ink-muted truncate">{user.email}</p>
            </div>
          </div>

          <div className="py-1.5">
            <Link
              to="/orders"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink no-underline hover:bg-white transition-colors duration-100"
            >
              <i className="ti ti-package text-base text-ink-muted w-4" />
              คำสั่งซื้อของฉัน
            </Link>

            <div className="h-px bg-shizen-border my-1" />

            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm bg-transparent border-none cursor-pointer hover:bg-white transition-colors duration-100 text-left text-[#993C1D]"
            >
              <i className="ti ti-logout text-base w-4" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
