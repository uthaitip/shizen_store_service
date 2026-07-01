import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { User } from '../../types'

const ICON_MAP: Record<string, string> = {
  '/cms':                      'ti-layout-dashboard',
  '/cms/orders':               'ti-package',
  '/cms/products':             'ti-tag',
  '/cms/users':                'ti-users',
  '/cms/roles':                'ti-shield-lock',
  '/cms/storefront':           'ti-layout',
  '/cms/settings/category':    'ti-category',
  '/cms/settings/shipping':    'ti-truck',
  '/cms/settings/payment':     'ti-credit-card',
  '/cms/settings/menu':        'ti-menu-2',
  '/cms/settings/permissions': 'ti-shield-check',
}

type NavNode = { _id: string; icon: string; label: string; to: string; children: NavNode[] }

function buildTree(
  menus: { _id: string; label: string; to: string; order: number; visible: boolean; parent?: string | null }[]
): NavNode[] {
  const visible = menus.filter((m) => m.visible).sort((a, b) => a.order - b.order)
  const map: Record<string, NavNode> = {}
  const roots: NavNode[] = []
  for (const m of visible) {
    map[m._id] = { _id: m._id, icon: ICON_MAP[m.to] ?? 'ti-point', label: m.label, to: m.to, children: [] }
  }
  for (const m of visible) {
    if (m.parent && map[m.parent]) map[m.parent].children.push(map[m._id])
    else roots.push(map[m._id])
  }
  return roots
}

function MenuItem({ item, onClose }: { item: NavNode; onClose: () => void }) {
  const hasChildren = item.children.length > 0
  const [open, setOpen] = useState(false)

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-ink bg-transparent border-none cursor-pointer hover:bg-white transition-colors duration-100 text-left"
        >
          <i className={`ti ${item.icon} text-base text-ink-muted w-4 shrink-0`} />
          <span className="flex-1">{item.label}</span>
          <i className={`ti ti-chevron-down text-xs text-ink-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <div className="pl-8 border-l border-shizen-border ml-4 mb-1">
            {item.children.map((child) => (
              <Link
                key={child._id}
                to={child.to}
                onClick={onClose}
                className="flex items-center gap-2 px-4 py-2 text-sm text-ink-muted no-underline hover:text-ink hover:bg-white transition-colors duration-100"
              >
                {child.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Link
      to={item.to}
      onClick={onClose}
      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink no-underline hover:bg-white transition-colors duration-100"
    >
      <i className={`ti ${item.icon} text-base text-ink-muted w-4 shrink-0`} />
      {item.label}
    </Link>
  )
}

export default function AdminMenu({ user }: { user: User }) {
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

  const navTree = buildTree(user.role?.menus ?? [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border transition-all duration-150 cursor-pointer bg-transparent ${open ? 'border-shizen-border bg-white' : 'border-transparent'} hover:border-shizen-border hover:bg-white`}
      >
        <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-semibold shrink-0">
          {user.initials}
        </div>
        <div className="text-left leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-ink">{user.name}</span>
            <span className="text-xs font-semibold tracking-wider px-1.5 py-px bg-ink text-primary">ADMIN</span>
          </div>
          <div className="text-xs text-ink-muted">ผู้ดูแลระบบ</div>
        </div>
        <i className={`ti ti-chevron-down text-sm text-ink-muted ml-1 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-[calc(100%+8px)] right-0 w-56 bg-washi border border-shizen-border rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="flex items-center gap-2.5 px-3.5 py-3 border-b border-shizen-border">
            <div className="w-8 h-8 rounded-full bg-primary shrink-0 flex items-center justify-center text-white text-xs font-semibold">
              {user.initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-ink truncate m-0">{user.name}</p>
              <p className="text-xs text-ink-muted truncate m-0">{user.email}</p>
            </div>
          </div>

          <div className="py-1.5 max-h-80 overflow-y-auto">
            {navTree.length > 0 ? (
              navTree.map((item) => (
                <MenuItem key={item._id} item={item} onClose={() => setOpen(false)} />
              ))
            ) : (
              <Link
                to="/cms"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink no-underline hover:bg-white transition-colors duration-100"
              >
                <i className="ti ti-layout-dashboard text-base text-ink-muted w-4" />
                แดชบอร์ด
              </Link>
            )}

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
