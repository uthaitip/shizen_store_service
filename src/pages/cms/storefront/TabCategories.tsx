import { useState } from 'react'
import { type StorefrontCategory } from '../../../lib/api'
import { TabDesc, ModalWrap, Field, ImageField } from './shared'

const EMPTY_CAT: StorefrontCategory = { id: '', name: '', nameJp: '', image: '' }

export default function TabCategories({ items, onChange }: { items: StorefrontCategory[]; onChange: (i: StorefrontCategory[]) => void }) {
  const [editing, setEditing] = useState<StorefrontCategory | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const openAdd = () => { setEditing({ ...EMPTY_CAT, id: Date.now().toString() }); setIsNew(true) }
  const openEdit = (c: StorefrontCategory) => { setEditing({ ...c }); setIsNew(false) }

  const save = () => {
    if (!editing) return
    if (isNew) onChange([...items, editing])
    else onChange(items.map((c) => (c.id === editing.id ? editing : c)))
    setEditing(null)
  }

  const set = (k: keyof StorefrontCategory, v: string) => setEditing((c) => c ? { ...c, [k]: v } : c)

  return (
    <>
      <TabDesc icon="ti-category" text="หมวดหมู่ที่แสดงในส่วน Shop by Category บนหน้าแรก — รูปและชื่อแต่ละหมวด" />

      <div className="flex justify-between items-center mb-3">
        <span className="text-xs text-ink-muted">{items.length} หมวดหมู่</span>
        <button onClick={openAdd} className="flex items-center gap-[6px] bg-ink text-washi border-none px-4 py-[7px] text-xs tracking-widest cursor-pointer">
          <i className="ti ti-plus" style={{ fontSize: 12 }} />เพิ่มหมวดหมู่
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border-[0.5px] border-shizen-border px-6 py-12 text-center">
          <i className="ti ti-category block mb-[10px]" style={{ fontSize: 32, color: 'var(--border)' }} />
          <p className="text-xs text-ink-muted m-0">ยังไม่มีหมวดหมู่ · กด "เพิ่มหมวดหมู่" เพื่อเริ่มต้น</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-[10px]">
          {items.map((c) => (
            <div key={c.id} className="bg-white border-[0.5px] border-shizen-border overflow-hidden">
              <div className="h-[100px] overflow-hidden bg-washi relative">
                {c.image
                  ? <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center"><i className="ti ti-photo" style={{ fontSize: 22, color: 'var(--border)' }} /></div>
                }
              </div>
              <div className="px-3 py-[10px] flex items-center justify-between">
                <div>
                  <p className="font-shippori text-sm text-ink m-0 mb-[1px]">{c.name}</p>
                  <p className="text-xs text-ink-muted m-0">{c.nameJp}</p>
                </div>
                <div className="flex gap-[5px]">
                  <button
                    onClick={() => openEdit(c)}
                    className="transition-colors hover:bg-washi border-[0.5px] border-shizen-border bg-transparent px-2 py-1 text-xs cursor-pointer text-ink"
                  >
                    <i className="ti ti-pencil" style={{ fontSize: 11 }} />
                  </button>
                  <button
                    onClick={() => setConfirmDelete(c.id)}
                    className="transition-colors hover:bg-[#FDF2F0] border-[0.5px] border-[#EDCCC4] bg-transparent px-2 py-1 text-xs cursor-pointer text-[#993C1D]"
                  >
                    <i className="ti ti-trash" style={{ fontSize: 11 }} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <ModalWrap title={isNew ? 'เพิ่มหมวดหมู่' : 'แก้ไขหมวดหมู่'} subtitle="หมวดหมู่สินค้า" onClose={() => setEditing(null)} onSave={save}>
          <div className="grid grid-cols-2 gap-[10px]">
            <Field label="ชื่อ (TH)" value={editing.name} onChange={(v) => set('name', v)} />
            <Field label="ชื่อญี่ปุ่น" value={editing.nameJp} onChange={(v) => set('nameJp', v)} />
          </div>
          <ImageField label="รูปภาพหมวดหมู่" value={editing.image} onChange={(v) => set('image', v)} />
        </ModalWrap>
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center"
          style={{ background: 'rgba(20,18,16,0.5)', backdropFilter: 'blur(3px)' }}
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-[320px] bg-white"
            style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.18)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-[22px] pt-5 pb-[14px]">
              <p className="font-shippori text-sm text-ink m-0 mb-[6px]">ลบหมวดหมู่นี้?</p>
              <p className="text-xs text-ink-muted m-0">การกระทำนี้ไม่สามารถยกเลิกได้</p>
            </div>
            <div className="px-[22px] py-[10px] border-t-[0.5px] border-shizen-border flex gap-2 justify-end">
              <button onClick={() => setConfirmDelete(null)} className="bg-transparent border-[0.5px] border-shizen-border px-[14px] py-[6px] text-xs cursor-pointer text-ink-muted">ยกเลิก</button>
              <button onClick={() => { onChange(items.filter((c) => c.id !== confirmDelete)); setConfirmDelete(null) }} className="bg-[#993C1D] text-white border-none px-4 py-[6px] text-xs cursor-pointer">ลบ</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
