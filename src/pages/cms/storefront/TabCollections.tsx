import { useState } from 'react'
import { type StorefrontCollection } from '../../../lib/api'
import { TabDesc, ModalWrap, Field, ImageUploadField, Toggle, Chip } from './shared'
import { lSt, iSt } from './shared'

const EMPTY_COL: StorefrontCollection = { id: '', nameJp: '', name: '', desc: '', items: 0, image: '', tag: '', featured: false, visible: true }

export default function TabCollections({ cols, onChange }: { cols: StorefrontCollection[]; onChange: (c: StorefrontCollection[]) => void }) {
  const [editing, setEditing] = useState<StorefrontCollection | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const openAdd = () => { setEditing({ ...EMPTY_COL, id: Date.now().toString() }); setIsNew(true) }
  const openEdit = (c: StorefrontCollection) => { setEditing({ ...c }); setIsNew(false) }
  const setFeatured = (id: string) => onChange(cols.map((c) => ({ ...c, featured: c.id === id })))
  const toggleVisible = (id: string) => onChange(cols.map((c) => c.id === id ? { ...c, visible: !(c.visible ?? true) } : c))

  const save = () => {
    if (!editing) return
    const updated = isNew ? [...cols, editing] : cols.map((c) => (c.id === editing.id ? editing : c))
    if (editing.featured) onChange(updated.map((c) => ({ ...c, featured: c.id === editing.id })))
    else onChange(updated)
    setEditing(null)
  }

  const set = (k: keyof StorefrontCollection, v: unknown) => setEditing((c) => c ? { ...c, [k]: v } : c)

  return (
    <>
      <TabDesc icon="ti-stack-2" text="คอลเลกชันที่แสดงในหน้าร้าน — คอลเลกชัน Featured จะถูกไฮไลต์เป็นพิเศษ" />

      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-[10px]">
          <span className="text-xs text-ink-muted">{cols.length} คอลเลกชัน</span>
          {cols.some((c) => c.featured) && (
            <span className="text-xs px-2 py-[2px] bg-[#FFF8E1] border-[0.5px] border-[#FFD54F] text-[#795548]">
              Featured: {cols.find((c) => c.featured)?.name}
            </span>
          )}
        </div>
        <button onClick={openAdd} className="flex items-center gap-[6px] bg-ink text-washi border-none px-4 py-[7px] text-xs tracking-widest cursor-pointer">
          <i className="ti ti-plus" style={{ fontSize: 12 }} />เพิ่มคอลเลกชัน
        </button>
      </div>

      <div className="bg-white border-[0.5px] border-shizen-border">
        {cols.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <i className="ti ti-stack-2 block mb-[10px]" style={{ fontSize: 32, color: 'var(--border)' }} />
            <p className="text-xs text-ink-muted m-0">ยังไม่มีคอลเลกชัน · กด "เพิ่มคอลเลกชัน" เพื่อเริ่มต้น</p>
          </div>
        ) : cols.map((c, i) => {
          const isVisible = c.visible ?? true
          return (
            <div
              key={c.id}
              className={`flex items-center gap-3 px-4 py-3 ${i < cols.length - 1 ? 'border-b-[0.5px] border-shizen-border' : ''} ${c.featured ? 'bg-[#FAFAF7]' : 'bg-white'} ${isVisible ? 'opacity-100' : 'opacity-50'}`}
            >
              <div className="w-[80px] h-[52px] flex-shrink-0 overflow-hidden bg-washi border-[0.5px] border-shizen-border relative">
                {c.image
                  ? <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center"><i className="ti ti-photo-off" style={{ fontSize: 16, color: 'var(--border)' }} /></div>
                }
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-[6px] mb-[2px]">
                  <p className="font-shippori text-sm text-ink m-0">{c.name}</p>
                  {c.featured && <span className="text-xs tracking-widest uppercase px-[6px] py-[2px] bg-primary text-ink font-semibold">FEATURED</span>}
                  <Chip active={isVisible} />
                </div>
                <p className="text-xs text-ink-muted m-0 mb-[1px]">{c.nameJp} · {c.tag} · {c.items} รายการ</p>
                <p className="text-xs text-ink-muted m-0 overflow-hidden text-ellipsis whitespace-nowrap max-w-[320px]">{c.desc}</p>
              </div>
              <div className="flex gap-[5px] flex-shrink-0 items-center">
                <Toggle value={isVisible} onChange={() => toggleVisible(c.id)} />
                {!c.featured && (
                  <button
                    onClick={() => setFeatured(c.id)}
                    title="ตั้งเป็น Featured"
                    className="transition-colors hover:text-primary border-[0.5px] border-shizen-border bg-transparent px-2 py-[5px] text-xs cursor-pointer text-ink-muted"
                  >
                    <i className="ti ti-star" style={{ fontSize: 12 }} />
                  </button>
                )}
                <button
                  onClick={() => openEdit(c)}
                  className="transition-colors hover:bg-washi border-[0.5px] border-shizen-border bg-transparent px-[10px] py-[5px] text-xs cursor-pointer text-ink flex items-center gap-1"
                >
                  <i className="ti ti-pencil" style={{ fontSize: 11 }} />แก้ไข
                </button>
                <button
                  onClick={() => setConfirmDelete(c.id)}
                  className="transition-colors hover:bg-[#FDF2F0] border-[0.5px] border-[#EDCCC4] bg-transparent px-2 py-[5px] text-xs cursor-pointer text-[#993C1D]"
                >
                  <i className="ti ti-trash" style={{ fontSize: 11 }} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {editing && (
        <ModalWrap title={isNew ? 'เพิ่มคอลเลกชัน' : 'แก้ไขคอลเลกชัน'} subtitle="คอลเลกชัน" onClose={() => setEditing(null)} onSave={save}>
          <div className="grid grid-cols-2 gap-[10px]">
            <Field label="ชื่อ (TH)" value={editing.name} onChange={(v) => set('name', v)} />
            <Field label="ชื่อญี่ปุ่น" value={editing.nameJp} onChange={(v) => set('nameJp', v)} />
          </div>
          <Field label="คำอธิบาย" value={editing.desc} onChange={(v) => set('desc', v)} rows={2} />
          <div className="grid grid-cols-2 gap-[10px]">
            <Field label="Tag" value={editing.tag} onChange={(v) => set('tag', v)} />
            <div className="mb-3">
              <label className={lSt}>จำนวนสินค้า</label>
              <input type="number" value={editing.items} onChange={(e) => set('items', Number(e.target.value))} className={iSt} />
            </div>
          </div>
          <ImageUploadField label="รูปภาพคอลเลกชัน" value={editing.image} onChange={(v) => set('image', v)} />
          <div className="flex flex-col gap-2 mt-1">
            <div className="flex items-center gap-[10px] px-3 py-[10px] bg-washi border-[0.5px] border-shizen-border">
              <Toggle value={editing.visible ?? true} onChange={() => set('visible', !(editing.visible ?? true))} />
              <div>
                <p className="text-xs text-ink m-0 mb-[1px]">แสดงในหน้าร้าน</p>
                <p className="text-xs text-ink-muted m-0">ปิดเพื่อซ่อนคอลเลกชันนี้ชั่วคราวโดยไม่ต้องลบ</p>
              </div>
            </div>
            <div className="flex items-center gap-[10px] px-3 py-[10px] bg-washi border-[0.5px] border-shizen-border">
              <Toggle value={!!editing.featured} onChange={() => set('featured', !editing.featured)} />
              <div>
                <p className="text-xs text-ink m-0 mb-[1px]">ตั้งเป็น Featured Collection</p>
                <p className="text-xs text-ink-muted m-0">คอลเลกชันนี้จะถูกไฮไลต์เป็นพิเศษในหน้าร้าน</p>
              </div>
            </div>
          </div>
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
              <p className="font-shippori text-sm text-ink m-0 mb-[6px]">ลบคอลเลกชันนี้?</p>
              <p className="text-xs text-ink-muted m-0">การกระทำนี้ไม่สามารถยกเลิกได้</p>
            </div>
            <div className="px-[22px] py-[10px] border-t-[0.5px] border-shizen-border flex gap-2 justify-end">
              <button onClick={() => setConfirmDelete(null)} className="bg-transparent border-[0.5px] border-shizen-border px-[14px] py-[6px] text-xs cursor-pointer text-ink-muted">ยกเลิก</button>
              <button onClick={() => { onChange(cols.filter((c) => c.id !== confirmDelete)); setConfirmDelete(null) }} className="bg-[#993C1D] text-white border-none px-4 py-[6px] text-xs cursor-pointer">ลบ</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
