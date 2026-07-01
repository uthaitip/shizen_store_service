import { MenuItem } from '../lib/api'

const MENU: MenuItem[] = [
  { _id: '1', label: 'สินค้า',       to: '/products',    order: 0, visible: true, requireLogin: false, requiredPermission: '' },
  { _id: '2', label: 'คอลเลกชัน',   to: '/collections', order: 1, visible: true, requireLogin: false, requiredPermission: '' },
  { _id: '3', label: 'เกี่ยวกับเรา', to: '/about',       order: 2, visible: true, requireLogin: false, requiredPermission: '' },
]

export function useMenu(): MenuItem[] {
  return MENU
}
