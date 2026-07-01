import { apiFetchGet, apiFetchPost, apiFetchPatch, apiFetchPatchNoId, apiFetchDelete } from './apiFetch'
import type { User, Product, Order } from '../types'

export const authApi = {
  login: (email: string, password: string) =>
    apiFetchPost<{ data: { user: User; token: string } }>('/auth/login', { email, password })
      .then(r => r.data),

  me: () =>
    apiFetchGet<{ data: User }>('/auth/me').then(r => r.data),

  register: (
    name: string, email: string, password: string,
    role?: string, phone?: string, birthDate?: string,
    address?: { houseNo?: string; moo?: string; village?: string; subdistrict?: string; district?: string; province?: string; zipCode?: string }
  ) =>
    apiFetchPost<{ data: { user: User; token: string } }>('/auth/register', {
      name, email, password,
      ...(role      && { role }),
      ...(phone     && { phone }),
      ...(birthDate && { birthDate }),
      ...(address   && { address }),
    }).then(r => r.data),
}

export const productsApi = {
  list: (params?: { search?: string; category?: string; collection?: string; page?: number; limit?: number }) =>
    apiFetchGet<Paginated<Product>>('/products', params as Record<string, unknown>),

  detail: (id: number | string) =>
    apiFetchGet<{ data: Product }>(`/products/${id}`).then(r => r.data),
}

export interface CmsProduct {
  _id: string
  name: string
  description: string
  price: number
  images: { url: string; isPrimary: boolean }[]
  category: string
  stock: number
  collections?: string[]
  isFeatured?: boolean
  createdAt?: string
  updatedAt?: string
}

export type CmsProductUpdateBody = {
  name?: string
  description?: string
  price?: number
  stock?: number
  category?: string
}

export const cmsProductApi = {
  list: (params?: { search?: string; category?: string; page?: number; limit?: number }) =>
    apiFetchGet<Paginated<CmsProduct>>(
      '/products',
      params as Record<string, unknown>,
    ),

  create: (formData: FormData) =>
    apiFetchPost<CmsProduct>('/cms/products', formData),

  update: (id: string, formData: FormData) =>
    apiFetchPatch<CmsProduct>('/cms/products', id, formData),

  remove: (id: string) =>
    apiFetchDelete('/cms/products', id),

  toggleFeatured: (id: string, isFeatured: boolean) =>
    apiFetchPatchNoId<CmsProduct>(`/cms/products/${id}/featured`, { isFeatured }),

  adjustStock: (id: string, delta: number) =>
    apiFetchPatchNoId<CmsProduct>(`/cms/products/${id}/stock`, { delta }),
}

export interface CmsOrder {
  _id: string
  orderNumber: string
  customer: { _id: string; name: string }
  items: { productId: string; name: string; image: string; qty: number; price: number }[]
  total: number
  status: 'pending' | 'confirmed' | 'packing' | 'shipped' | 'delivered' | 'cancelled'
  shippingAddress: { name: string; phone: string; address: string }
  tracking?: { provider?: string; number?: string }
  createdAt: string
  updatedAt: string
}

export interface DashboardStats {
  totalRevenue: number
  totalOrders: number
  pendingCount: number
  packingCount: number
}

export const cmsOrdersApi = {
  list: (params?: { status?: string; search?: string; page?: number; limit?: number; sort?: string; dir?: string }) =>
    apiFetchGet<{ data: CmsOrder[]; pagination: { total: number; page: number; limit: number } }>('/cms/orders', params as Record<string, unknown>),

  updateStatus: (id: string, status: string, tracking?: { provider?: string; number?: string }) =>
    apiFetchPatchNoId<CmsOrder>(`/cms/orders/${id}/status`, { status, ...(tracking && { tracking }) }),

  dashboard: () =>
    apiFetchGet<{ data: DashboardStats }>('/orders/dashboard'),
}

export const ordersApi = {
  list: () =>
    apiFetchGet<{ data: Order[] }>('/me/orders'),

  cancel: (id: string) =>
    apiFetchPatchNoId<{ data: Order }>(`/me/orders/${id}/cancel`, {}),

  place: (payload: {
    items: { productId: string; quantity: number }[]
    shippingAddress: { name: string; phone: string; address: string }
    paymentMethod?: string
    note?: string
  }) => apiFetchPost<{ data: Order }>('/orders', payload),
}

export interface AddressEntry {
  _id: string
  label: 'บ้าน' | 'ที่ทำงาน' | 'อื่นๆ'
  name: string
  phone: string
  address: string
  note: string
  isDefault: boolean
}

export const addressApi = {
  list:       ()                                                        => apiFetchGet<{ data: AddressEntry[] }>('/me/addresses'),
  create:     (body: Omit<AddressEntry, '_id'>)                        => apiFetchPost<AddressEntry>('/me/addresses', body),
  update:     (id: string, body: Partial<Omit<AddressEntry, '_id'>>)   => apiFetchPatch<AddressEntry>('/me/addresses', id, body),
  remove:     (id: string)                                              => apiFetchDelete('/me/addresses', id),
  setDefault: (id: string)                                              => apiFetchPatchNoId<AddressEntry>(`/me/addresses/${id}/default`, {}),
}

export interface ShippingCarrier {
  id: string
  name: string
  trackingUrl: string
  isActive: boolean
}

export interface ShippingConfig {
  carriers: ShippingCarrier[]
  codEnabled: boolean
  freeShippingThreshold: number
}

export const shippingApi = {
  getConfig:    ()                              => apiFetchGet<{ data: ShippingConfig }>('/shipping/config'),
  updateConfig: (body: Partial<ShippingConfig>) => apiFetchPatchNoId<{ data: ShippingConfig }>('/cms/shipping', body),
}

export interface PaymentMethod {
  _id?: string
  name: string
  type: 'cod' | 'bank_transfer' | 'promptpay' | 'other'
  description: string
  instructions: string
  isActive: boolean
}

export interface PaymentConfig {
  methods: PaymentMethod[]
}

export const paymentApi = {
  getConfig:    ()                                    => apiFetchGet<{ data: PaymentConfig }>('/payment/config'),
  updateConfig: (body: { methods: PaymentMethod[] }) => apiFetchPatchNoId<{ data: PaymentConfig }>('/cms/payment', body),
}

export interface Category {
  _id: string
  name: string
  code: string
  description: string
  createdBy: { _id: string; name: string; initials: string }
  createdAt: string
  updatedAt: string
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  pages: number
}

export interface Paginated<T> {
  data: T[]
  pagination: PaginationMeta
}

export const categoryApi = {
  list: (params?: { search?: string; page?: number; limit?: number }) =>
    apiFetchGet<Paginated<Category>>('/categories', params),

  get: (id: string) =>
    apiFetchGet<Category>(`/categories/${id}`),

  create: (data: { name: string; description?: string }) =>
    apiFetchPost<Category>('/cms/categories', data),

  update: (id: string, data: { name?: string; code?: string; description?: string }) =>
    apiFetchPatch<Category>('/cms/categories', id, data),

  remove: (id: string) =>
    apiFetchDelete('/cms/categories', id),
}

export interface CmsRole {
  _id: string
  name: string
  code: string
  description: string
  isSystem: boolean
  permissions: string[]
  menus: { _id: string; label: string; to: string; order: number; visible: boolean }[]
  createdAt?: string
  updatedAt?: string
}

export interface CmsUserEntry {
  _id: string
  name: string
  email: string
  initials: string
  role: { _id: string; name: string }
  status: 'active' | 'banned'
  isSystem?: boolean
  createdAt: string
  orderCount?: number
}

export const roleApi = {
  list: () =>
    apiFetchGet<{ data: CmsRole[] }>('/cms/roles'),

  create: (data: { name: string; code: string; description?: string; permissions?: string[] }) =>
    apiFetchPost<CmsRole>('/cms/roles', data),

  update: (id: string, data: { name?: string; description?: string; permissions?: string[] }) =>
    apiFetchPatch<CmsRole>('/cms/roles', id, data),

  updateMenus: (id: string, menuIds: string[]) =>
    apiFetchPatchNoId<CmsRole>(`/cms/roles/${id}/menus`, { menuIds }),

  remove: (id: string) =>
    apiFetchDelete('/cms/roles', id),
}

export interface CmsUserDetail extends CmsUserEntry {
  phone?:     string
  birthDate?: string
  avatar?:    string
  addresses?: {
    _id: string; label: string; name: string; phone: string
    houseNo: string; moo: string; village: string
    subdistrict: string; district: string; province: string; zipCode: string
    note: string; isDefault: boolean
  }[]
}

export const cmsUserApi = {
  list: (params?: { search?: string; role?: string; status?: string; page?: number; limit?: number; sort?: string; dir?: string }) =>
    apiFetchGet<{ data: CmsUserEntry[]; pagination: PaginationMeta }>('/cms/users', params as Record<string, unknown>),

  get: (id: string) =>
    apiFetchGet<{ data: CmsUserDetail }>(`/cms/users/${id}`).then(r => r.data),

  update: (id: string, body: {
    name?: string; email?: string; phone?: string; birthDate?: string; role?: string
    password?: string
    address?: { houseNo?: string; moo?: string; village?: string; subdistrict?: string; district?: string; province?: string; zipCode?: string }
  }) =>
    apiFetchPatchNoId<CmsUserDetail>(`/cms/users/${id}`, body),

  updateRole:   (id: string, roleId: string)     => apiFetchPatchNoId<CmsUserEntry>(`/cms/users/${id}/role`,   { role_id: roleId }),
  updateStatus: (id: string, status: string)     => apiFetchPatchNoId<CmsUserEntry>(`/cms/users/${id}/status`, { status }),
  updateAvatar: (id: string, formData: FormData) => apiFetchPatchNoId<CmsUserEntry>(`/cms/users/${id}/avatar`, formData),
}

export interface GeoProvince { id: number; nameTh: string; nameEn: string }
export interface GeoAmphoe   { id: number; nameTh: string; nameEn: string; provinceId: number }
export interface GeoTambon   {
  id: number; nameTh: string; nameEn: string
  amphoeId: number; amphoeName: string
  provinceId: number; provinceName: string
  zipCode: string
}

export const geoApi = {
  provinces: (params?: { search?: string }) =>
    apiFetchGet<{ data: GeoProvince[] }>('/geo/provinces', params),

  amphoes: (provinceId: number, params?: { search?: string }) =>
    apiFetchGet<{ data: GeoAmphoe[] }>('/geo/amphoes', { province_id: provinceId, ...params }),

  tambons: (params: { amphoeId?: number; provinceId?: number; search?: string }) =>
    apiFetchGet<{ data: GeoTambon[] }>('/geo/tambons', {
      ...(params.amphoeId   && { amphoe_id:   params.amphoeId }),
      ...(params.provinceId && { province_id: params.provinceId }),
      ...(params.search     && { search:       params.search }),
    }),
}

export interface StorefrontProduct {
  id: string; name: string; nameJp: string; description: string
  price: number; image: string; tag: string
}

export interface StorefrontCategory {
  id: string; name: string; nameJp: string; image: string
}

export interface StorefrontCollection {
  id: string; nameJp: string; name: string; desc: string
  items: number; image: string; tag: string; featured?: boolean; visible?: boolean
}

export interface StorefrontFullData {
  hero:                { visible: boolean; badge: string; title: string; subtitle: string; ctaPrimary: string; ctaSecondary: string; productName: string; productPrice: number; image: string }
  newArrivals:         { visible: boolean; label: string; title: string }
  promoBanner:         { visible: boolean; badge: string; title: string; subtitle: string; cta: string; image: string }
  categories:          { visible: boolean; label: string; title: string }
  about: {
    hero:       { badge: string; title: string; image: string }
    story:      { badge: string; title: string; paragraphs: string[] }
    philosophy: { badge: string; title: string; pillars: { kanji: string; reading: string; title: string; desc: string }[] }
    standards:  { badge: string; title: string; values: { no: string; title: string; desc: string }[] }
    cta:        { badge: string; title: string; subtitle: string; btnPrimary: string; btnSecondary: string }
  }
  newArrivalsProducts: CmsProduct[]
  categoryItems:       StorefrontCategory[]
  collections:         StorefrontCollection[]
}

export const storefrontApi = {
  get: () =>
    apiFetchGet<{ data: StorefrontFullData | null }>('/cms/storefront'),

  patch: (body: Partial<StorefrontFullData>) =>
    apiFetchPatchNoId<{ data: StorefrontFullData }>('/cms/storefront', body),

  uploadImage: (formData: FormData) =>
    apiFetchPost<{ data: { url: string } }>('/cms/storefront/image', formData)
      .then(r => r.data.url),
}

export interface MenuItem {
  _id: string
  label: string
  to: string
  order: number
  visible: boolean
  requireLogin: boolean
  requiredPermission: string
  parent?: string | null
  children?: MenuItem[]
}

export const menuApi = {
  getPublic: () => apiFetchGet<{ data: MenuItem[] }>('/menu').then(r => r.data),
  getAll:    () => apiFetchGet<{ data: MenuItem[] }>('/menu/all').then(r => r.data),
  list: (params?: { search?: string; page?: number; limit?: number; status?: string }) =>
    apiFetchGet<{ data: (MenuItem & { depth: number })[]; total: number }>('/menu/list', params as Record<string, unknown>),
  create:    (data: Partial<MenuItem>) =>
    apiFetchPost<{ data: MenuItem }>('/menu', data).then(r => r.data),
  update:    (id: string, data: Partial<MenuItem>) =>
    apiFetchPatchNoId<{ data: MenuItem }>(`/menu/${id}`, data).then(r => r.data),
  remove:    (id: string) => apiFetchDelete('/menu', id),
  reorder:   (ids: string[]) =>
    apiFetchPatchNoId<{ data: MenuItem[] }>('/menu/reorder', { ids }).then(r => r.data),
}

export { default } from './httpClient'
