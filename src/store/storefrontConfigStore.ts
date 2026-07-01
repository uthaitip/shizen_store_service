import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Pillar {
  kanji: string
  reading: string
  title: string
  desc: string
}

export interface AboutValue {
  no: string
  title: string
  desc: string
}

export interface AboutConfig {
  hero:       { badge: string; title: string; image: string }
  story:      { badge: string; title: string; paragraphs: string[] }
  philosophy: { badge: string; title: string; pillars: Pillar[] }
  standards:  { badge: string; title: string; values: AboutValue[] }
  cta:        { badge: string; title: string; subtitle: string; btnPrimary: string; btnSecondary: string }
}

export interface HeroConfig {
  visible: boolean
  badge: string
  title: string
  subtitle: string
  ctaPrimary: string
  ctaSecondary: string
  productName: string
  productPrice: number
  image: string
}

export interface NewArrivalsConfig {
  visible: boolean
  label: string
  title: string
}

export interface PromoBannerConfig {
  visible: boolean
  badge: string
  title: string
  subtitle: string
  cta: string
  image: string
}

export interface CategoriesConfig {
  visible: boolean
  label: string
  title: string
}

export interface StorefrontConfig {
  hero:        HeroConfig
  newArrivals: NewArrivalsConfig
  promoBanner: PromoBannerConfig
  categories:  CategoriesConfig
  about:       AboutConfig
}

export const DEFAULT_CONFIG: StorefrontConfig = {
  hero: {
    visible: true,
    badge: '新作 — Collection 2025',
    title: 'ความเรียบง่าย\nคือความงดงาม',
    subtitle: 'งานหัตถกรรมญี่ปุ่นที่ผ่านการคัดสรรอย่างพิถีพิถัน ผสานปรัชญา Wabi-Sabi เข้ากับชีวิตประจำวัน',
    ctaPrimary: 'ช้อปเลย',
    ctaSecondary: 'ดูคอลเลกชัน',
    productName: 'บอนไซสนเขียว',
    productPrice: 3290,
    image: 'https://images.unsplash.com/photo-1599598425947-5202edd56bdb?w=900&h=1200&fit=crop&crop=center',
  },
  newArrivals: {
    visible: true,
    label: '新着',
    title: 'New Arrivals',
  },
  promoBanner: {
    visible: true,
    badge: '限定コレクション · Limited Edition',
    title: 'Wabi-Sabi\nCollection',
    subtitle: 'รับความงามจากความไม่สมบูรณ์ — คอลเลกชันที่เกิดจากรอยมือ ร่องรอยแห่งกาลเวลา และวัสดุธรรมชาติ',
    cta: 'ดูคอลเลกชัน',
    image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=900&h=600&fit=crop&crop=center',
  },
  categories: {
    visible: true,
    label: 'カテゴリー',
    title: 'Shop by Category',
  },
  about: {
    hero: {
      badge: '自然について · About Us',
      title: 'ปรัชญาแห่ง\nความเรียบง่าย',
      image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1600&h=900&fit=crop&crop=center',
    },
    story: {
      badge: '物語 · Our Story',
      title: 'ที่มาของ\n自然 Shizen',
      paragraphs: [
        '自然 Shizen เริ่มต้นจากความหลงใหลในศิลปะบอนไซและปรัชญาเซนของญี่ปุ่น ผู้ก่อตั้งได้ใช้เวลากว่า 3 ปีในการศึกษาการดูแลบอนไซกับปรมาจารย์ที่เมืองไทโอกิ ก่อนนำความรู้นั้นกลับมาสู่ไทย',
        'ทุกชิ้นงานที่เราคัดสรรมาสะท้อนแนวคิด Wabi-Sabi — ความงามในความไม่สมบูรณ์ ความเป็นชั่วคราว และสิ่งที่ยังไม่เสร็จสมบูรณ์',
        'เราเชื่อว่าพืชและธรรมชาติมีพลังในการสร้างพื้นที่สงบภายในบ้าน และเชื่อมโยงมนุษย์กลับสู่ธรรมชาติในชีวิตเมืองยุคใหม่',
      ],
    },
    philosophy: {
      badge: '哲学 · Philosophy',
      title: 'สามเสาหลักของ Wabi-Sabi',
      pillars: [
        { kanji: '不完全', reading: 'Fukanzen', title: 'ความไม่สมบูรณ์', desc: 'ความงามที่แท้จริงไม่จำเป็นต้องสมบูรณ์แบบ รอยร้าว รอยกาลเวลา คือส่วนหนึ่งของเรื่องราว' },
        { kanji: '無常',   reading: 'Mujō',      title: 'ความไม่เที่ยง',   desc: 'ทุกสิ่งเปลี่ยนแปลง บอนไซที่เติบโตทุกฤดูกาล สะท้อนวัฏจักรของชีวิตที่ต่อเนื่อง' },
        { kanji: '不足',   reading: 'Fusoku',    title: 'ความพอเพียง',    desc: 'ความเรียบง่ายไม่ใช่ความขาด แต่คือการเลือกที่มีสติ เพื่อให้สิ่งสำคัญโดดเด่นขึ้น' },
      ],
    },
    standards: {
      badge: 'こだわり · Our Standards',
      title: 'เราคัดสรรอย่างไร',
      values: [
        { no: '01', title: 'คัดสรรด้วยมือ',      desc: 'ทุกชิ้นผ่านการตรวจสอบคุณภาพโดยผู้เชี่ยวชาญก่อนส่งถึงมือคุณ' },
        { no: '02', title: 'แหล่งที่มาโปร่งใส',  desc: 'เราบอกเสมอว่าแต่ละชิ้นมาจากที่ไหน ปลูกโดยใคร และใช้เวลานานแค่ไหน' },
        { no: '03', title: 'บรรจุภัณฑ์เป็นมิตร', desc: 'ใช้วัสดุรีไซเคิลและกระดาษวาชิห่อทุกชิ้น เพื่อลดผลกระทบต่อสิ่งแวดล้อม' },
        { no: '04', title: 'ดูแลหลังการขาย',     desc: 'ทีมผู้เชี่ยวชาญพร้อมให้คำแนะนำการดูแลบอนไซตลอดอายุการใช้งาน' },
      ],
    },
    cta: {
      badge: 'さあ、始めましょう',
      title: 'พร้อมเริ่มต้นแล้วหรือยัง?',
      subtitle: 'เลือกบอนไซและสวนถาดที่ใช่สำหรับคุณ แต่ละชิ้นรอคุณอยู่',
      btnPrimary: 'ดูสินค้าทั้งหมด',
      btnSecondary: 'สมัครสมาชิก',
    },
  },
}

interface StorefrontConfigState {
  config: StorefrontConfig
  hydrate: (config: StorefrontConfig) => void
  updateSection: <K extends keyof Omit<StorefrontConfig, 'about'>>(
    section: K, data: Partial<StorefrontConfig[K]>
  ) => void
  toggleSection: (section: keyof Pick<StorefrontConfig, 'hero' | 'newArrivals' | 'promoBanner' | 'categories'>) => void
  updateAbout: <K extends keyof AboutConfig>(section: K, data: Partial<AboutConfig[K]>) => void
  reset: () => void
}

export const useStorefrontConfigStore = create<StorefrontConfigState>()(
  persist(
    (set) => ({
      config: DEFAULT_CONFIG,

      hydrate: (config) => set({ config }),

      updateSection: (section, data) =>
        set((state) => ({
          config: { ...state.config, [section]: { ...state.config[section], ...data } },
        })),

      toggleSection: (section) =>
        set((state) => ({
          config: {
            ...state.config,
            [section]: { ...state.config[section], visible: !state.config[section].visible },
          },
        })),

      updateAbout: (section, data) =>
        set((state) => ({
          config: {
            ...state.config,
            about: { ...state.config.about, [section]: { ...state.config.about[section], ...data } },
          },
        })),

      reset: () => set({ config: DEFAULT_CONFIG }),
    }),
    {
      name: 'storefront-config',
      version: 1,
      migrate: (persisted: any, version: number) => {
        if (version < 1 && persisted?.config) {
          if (!persisted.config.about) {
            persisted.config.about = DEFAULT_CONFIG.about
          }
          for (const key of ['hero', 'newArrivals', 'promoBanner', 'categories'] as const) {
            if (persisted.config[key]) {
              persisted.config[key].visible = persisted.config[key].visible ?? true
            }
          }
        }
        return persisted
      },
    }
  )
)
