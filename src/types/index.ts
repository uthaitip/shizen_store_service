export interface Product {
  id: number
  name: string
  description: string
  price: number
  image: string
  category: string
  stock: number
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface UserRole {
  _id: string
  name: string
  permissions: string[]
  menus: { _id: string; label: string; to: string; order: number; visible: boolean; parent?: string | null }[]
}

export interface User {
  _id: string
  name: string
  email: string
  role: UserRole
  initials: string
  status?: string
}

export interface Address {
  id: string
  label: 'บ้าน' | 'ที่ทำงาน' | 'อื่นๆ'
  name: string
  phone: string
  address: string
  note: string
  isDefault: boolean
}

export interface OrderItem {
  productId: string
  name: string
  image: string
  qty: number
  price: number
}

export interface Order {
  _id: string
  orderNumber: string
  items: OrderItem[]
  total: number
  status: 'pending' | 'confirmed' | 'packing' | 'shipped' | 'delivered' | 'cancelled'
  shippingAddress?: { name: string; phone: string; address: string; note?: string }
  paymentMethod?: string
  note?: string
  tracking?: { provider?: string; number?: string }
  createdAt: string
}
