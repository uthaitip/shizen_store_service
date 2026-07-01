import { create } from 'zustand'

export interface HomeProduct {
  id: string
  name: string
  nameJp: string
  description: string
  price: number
  image: string
  tag: string
}

export interface HomeCategory {
  id: string
  name: string
  nameJp: string
  image: string
}

export interface StoreCollection {
  id: string
  nameJp: string
  name: string
  desc: string
  items: number
  image: string
  tag: string
  featured?: boolean
  visible?: boolean
}

const DEFAULT_PRODUCTS: HomeProduct[] = [
  {
    id: '1', name: 'บอนไซสนเขียว', nameJp: '盆栽',
    description: 'บอนไซสายพันธุ์สน อายุ 5 ปี ทรงตั้งตรง พร้อมถาดดินเผาญี่ปุ่น',
    price: 3290, image: 'https://images.unsplash.com/photo-1599598425947-5202edd56bdb?w=600&h=800&fit=crop&crop=center', tag: '盆栽 · Bonsai',
  },
  {
    id: '2', name: 'สวนถาดหินขาว', nameJp: '盆景',
    description: 'จัดสวนถาดสไตล์เซน หินแม่น้ำขาว กรวดดำ และมอสสด ขนาด 40×30 ซม.',
    price: 1890, image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=600&h=800&fit=crop&crop=center', tag: '盆景 · Tray Garden',
  },
  {
    id: '3', name: 'มอสบอลโคเกดามะ', nameJp: '苔玉',
    description: 'มอสบอลสไตล์ญี่ปุ่น ปลูกเฟิร์นใบละเอียด แขวนหรือวางได้',
    price: 890, image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=800&fit=crop&crop=center', tag: '苔玉 · Kokedama',
  },
]

export const DEFAULT_CATEGORY_ITEMS: HomeCategory[] = [
  { id: '1', name: 'บอนไซ',        nameJp: '盆栽', image: 'https://images.unsplash.com/photo-1601758124096-4f98d88ee2a2?w=600&h=800&fit=crop&crop=center' },
  { id: '2', name: 'สวนถาด',       nameJp: '盆景', image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&h=800&fit=crop&crop=center' },
  { id: '3', name: 'กระถางและถาด', nameJp: '鉢',   image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&h=800&fit=crop&crop=center' },
  { id: '4', name: 'อุปกรณ์ดูแล', nameJp: '道具', image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=800&fit=crop&crop=center' },
]

export const DEFAULT_COLLECTIONS: StoreCollection[] = [
  { id: 'beginners',  nameJp: '初心者',   name: 'สำหรับมือใหม่',            desc: 'คอลเลกชันที่คัดสรรมาสำหรับผู้เริ่มต้น ดูแลง่าย ทนทาน เหมาะกับทุกสภาพแวดล้อม',               items: 12, image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&h=800&fit=crop&crop=center', tag: 'เริ่มต้นเลย', featured: true },
  { id: 'wabi-sabi',  nameJp: '侘び寂び', name: 'Wabi-Sabi',               desc: 'ชิ้นงานที่สะท้อนความงามในความไม่สมบูรณ์ รอยกาลเวลา และพื้นผิวธรรมชาติ',                    items: 8,  image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=900&h=700&fit=crop&crop=center',  tag: 'เซน' },
  { id: 'indoor',     nameJp: '室内',     name: 'สวนในบ้าน',               desc: 'พรรณไม้และสวนถาดที่เหมาะกับพื้นที่ในร่ม แสงน้อย ฝุ่นน้อย เหมาะกับคอนโด',                  items: 15, image: 'https://images.unsplash.com/photo-1599598425947-5202edd56bdb?w=900&h=700&fit=crop&crop=center', tag: 'อินดอร์' },
  { id: 'autumn',     nameJp: '秋',       name: 'คอลเลกชันฤดูใบไม้ร่วง',  desc: 'บอนไซและต้นไม้ที่แสดงสีสันสวยงามในช่วงฤดูใบไม้ร่วง เมเปิ้ล, เกาลัด, และไม้ผลัดใบ',        items: 6,  image: 'https://images.unsplash.com/photo-1601758124096-4f98d88ee2a2?w=900&h=700&fit=crop&crop=center', tag: 'ตามฤดูกาล' },
  { id: 'gifting',    nameJp: '贈り物',   name: 'ของขวัญพิเศษ',           desc: 'เซตของขวัญพิเศษ พร้อมกล่องของขวัญสไตล์ญี่ปุ่น การ์ด และคำแนะนำการดูแลเบื้องต้น',            items: 9,  image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=900&h=700&fit=crop&crop=center', tag: 'ของขวัญ' },
  { id: 'zen-garden', nameJp: '禅庭',     name: 'สวนเซน',                  desc: 'สวนทรายเซน หินธรรมชาติ และกรวดขาว สร้างพื้นที่สมาธิในบ้านหรือสำนักงาน',                     items: 7,  image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=900&h=700&fit=crop&crop=center', tag: 'เซน' },
]

interface StorefrontDataState {
  newArrivalsProducts: HomeProduct[]
  categoryItems: HomeCategory[]
  collections: StoreCollection[]
  hydrate: (data: { newArrivalsProducts: HomeProduct[]; categoryItems: HomeCategory[]; collections: StoreCollection[] }) => void
  setNewArrivalsProducts: (products: HomeProduct[]) => void
  setCategoryItems: (items: HomeCategory[]) => void
  setCollections: (items: StoreCollection[]) => void
}

export const useStorefrontDataStore = create<StorefrontDataState>()((set) => ({
  newArrivalsProducts: DEFAULT_PRODUCTS,
  categoryItems: DEFAULT_CATEGORY_ITEMS,
  collections: DEFAULT_COLLECTIONS,
  hydrate: (data) => set(data),
  setNewArrivalsProducts: (products) => set({ newArrivalsProducts: products }),
  setCategoryItems: (items) => set({ categoryItems: items }),
  setCollections: (items) => set({ collections: items }),
}))
