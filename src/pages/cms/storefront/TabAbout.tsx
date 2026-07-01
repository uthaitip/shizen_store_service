import { useState, useEffect } from 'react'
import { type AboutConfig, type Pillar, type AboutValue } from '../../../store/storefrontConfigStore'
import { TabDesc, Field, ImageField } from './shared'

interface TabAboutProps {
  about: AboutConfig
  onSaveSection: (key: keyof AboutConfig, data: unknown) => void
}

export default function TabAbout({ about, onSaveSection }: TabAboutProps) {
  const [open, setOpen] = useState<keyof AboutConfig | null>('hero')

  const [heroDraft,  setHeroDraft]  = useState({ ...about.hero })
  const [storyDraft, setStoryDraft] = useState({ ...about.story, paragraphs: [...about.story.paragraphs] })
  const [philoDraft, setPhiloDraft] = useState({ ...about.philosophy, pillars: about.philosophy.pillars.map((p) => ({ ...p })) })
  const [stdDraft,   setStdDraft]   = useState({ ...about.standards, values: about.standards.values.map((v) => ({ ...v })) })
  const [ctaDraft,   setCtaDraft]   = useState({ ...about.cta })

  useEffect(() => {
    setHeroDraft({ ...about.hero })
    setStoryDraft({ ...about.story, paragraphs: [...about.story.paragraphs] })
    setPhiloDraft({ ...about.philosophy, pillars: about.philosophy.pillars.map((p) => ({ ...p })) })
    setStdDraft({ ...about.standards, values: about.standards.values.map((v) => ({ ...v })) })
    setCtaDraft({ ...about.cta })
  }, [about])

  const [saved, setSaved] = useState<string | null>(null)
  const saveSection = (key: keyof AboutConfig, data: unknown) => {
    onSaveSection(key, data)
    setSaved(key)
    setTimeout(() => setSaved(null), 1800)
  }

  const setPillar = (i: number, k: keyof Pillar, v: string) =>
    setPhiloDraft((d) => ({ ...d, pillars: d.pillars.map((p, idx) => idx === i ? { ...p, [k]: v } : p) }))

  const setVal = (i: number, k: keyof AboutValue, v: string) =>
    setStdDraft((d) => ({ ...d, values: d.values.map((val, idx) => idx === i ? { ...val, [k]: v } : val) }))

  const AccHead = ({ sKey, icon, label, subtitle }: { sKey: keyof AboutConfig; icon: string; label: string; subtitle: string }) => {
    const isOpen = open === sKey
    const isSaved = saved === sKey
    return (
      <button
        onClick={() => setOpen(isOpen ? null : sKey)}
        className={`w-full flex items-center gap-3 px-[18px] py-[14px] border-none border-b-[0.5px] border-shizen-border cursor-pointer text-left transition-colors ${isOpen ? 'bg-white' : 'bg-washi'}`}
      >
        <div className={`w-8 h-8 flex items-center justify-center flex-shrink-0 transition-colors duration-150 ${isOpen ? 'bg-ink' : 'bg-shizen-border'}`}>
          <i className={`ti ${icon}`} style={{ fontSize: 13, color: isOpen ? 'white' : 'var(--muted)' }} />
        </div>
        <div className="flex-1">
          <p className={`text-xs m-0 mb-[1px] ${isOpen ? 'font-medium text-ink' : 'font-normal text-ink-muted'}`}>{label}</p>
          <p className="text-xs text-ink-muted m-0">{subtitle}</p>
        </div>
        {isSaved && <span className="text-xs text-[#2E7D32] flex items-center gap-1"><i className="ti ti-check" style={{ fontSize: 11 }} />บันทึกแล้ว</span>}
        <i className={`ti ${isOpen ? 'ti-chevron-up' : 'ti-chevron-down'} text-ink-muted`} style={{ fontSize: 12 }} />
      </button>
    )
  }

  const SaveBtn = ({ sKey, data }: { sKey: keyof AboutConfig; data: unknown }) => (
    <div className="flex justify-end mt-3">
      <button
        onClick={() => saveSection(sKey, data)}
        className={`flex items-center gap-[5px] text-white border-none px-[18px] py-[7px] text-xs cursor-pointer transition-colors duration-200 ${saved === sKey ? 'bg-[#2E7D32]' : 'bg-ink'}`}
      >
        <i className={`ti ${saved === sKey ? 'ti-check' : 'ti-device-floppy'}`} style={{ fontSize: 11 }} />
        {saved === sKey ? 'บันทึกแล้ว' : 'บันทึก'}
      </button>
    </div>
  )

  const SECTIONS: { key: keyof AboutConfig; icon: string; label: string; subtitle: string }[] = [
    { key: 'hero',       icon: 'ti-photo',          label: 'Hero หน้าเกี่ยวกับเรา',   subtitle: 'Badge, หัวข้อ และรูปภาพ hero' },
    { key: 'story',      icon: 'ti-book',            label: 'Our Story',                subtitle: 'เรื่องราวที่มาของ Shizen' },
    { key: 'philosophy', icon: 'ti-yin-yang',        label: 'Philosophy · Pillars',     subtitle: 'สามเสาหลักของ Wabi-Sabi' },
    { key: 'standards',  icon: 'ti-certificate',     label: 'Our Standards · Values',   subtitle: 'มาตรฐานและคุณค่าของร้าน' },
    { key: 'cta',        icon: 'ti-speakerphone',    label: 'CTA Section',              subtitle: 'ปุ่มเรียกร้องให้ดำเนินการ' },
  ]

  return (
    <>
      <TabDesc icon="ti-info-circle" text="เนื้อหาของหน้า 'เกี่ยวกับเรา' — คลิกแต่ละส่วนเพื่อขยายและแก้ไข บันทึกแยกกันได้ทุก section" />

      <div className="border-[0.5px] border-shizen-border bg-washi">
        {SECTIONS.map(({ key, icon, label, subtitle }) => (
          <div key={key}>
            <AccHead sKey={key} icon={icon} label={label} subtitle={subtitle} />

            {open === key && (
              <div className="px-5 pt-[18px] pb-4 bg-white border-b-[0.5px] border-shizen-border">
                {key === 'hero' && (
                  <>
                    <div className="grid grid-cols-2 gap-[10px]">
                      <Field label="Badge" value={heroDraft.badge} onChange={(v) => setHeroDraft((d) => ({ ...d, badge: v }))} />
                      <Field label="Title" value={heroDraft.title} onChange={(v) => setHeroDraft((d) => ({ ...d, title: v }))} />
                    </div>
                    <ImageField label="รูปภาพ Hero" value={heroDraft.image ?? ''} onChange={(v) => setHeroDraft((d) => ({ ...d, image: v }))} />
                    <SaveBtn sKey="hero" data={heroDraft} />
                  </>
                )}

                {key === 'story' && (
                  <>
                    <div className="grid grid-cols-2 gap-[10px]">
                      <Field label="Badge" value={storyDraft.badge} onChange={(v) => setStoryDraft((d) => ({ ...d, badge: v }))} />
                      <Field label="Title" value={storyDraft.title} onChange={(v) => setStoryDraft((d) => ({ ...d, title: v }))} />
                    </div>
                    {storyDraft.paragraphs.map((para, i) => (
                      <Field key={i} label={`ย่อหน้า ${i + 1}`} value={para} onChange={(v) => setStoryDraft((d) => { const p = [...d.paragraphs]; p[i] = v; return { ...d, paragraphs: p } })} rows={3} />
                    ))}
                    <SaveBtn sKey="story" data={storyDraft} />
                  </>
                )}

                {key === 'philosophy' && (
                  <>
                    <div className="grid grid-cols-2 gap-[10px] mb-3">
                      <Field label="Badge" value={philoDraft.badge} onChange={(v) => setPhiloDraft((d) => ({ ...d, badge: v }))} />
                      <Field label="Title" value={philoDraft.title} onChange={(v) => setPhiloDraft((d) => ({ ...d, title: v }))} />
                    </div>
                    <div className="flex flex-col gap-2">
                      {philoDraft.pillars.map((p, i) => (
                        <div key={i} className="bg-washi border-[0.5px] border-shizen-border p-[14px]">
                          <p className="font-shippori text-xl text-primary m-0 mb-[10px]">{p.kanji || '—'}</p>
                          <div className="grid grid-cols-2 gap-2">
                            <Field label="คันจิ" value={p.kanji} onChange={(v) => setPillar(i, 'kanji', v)} />
                            <Field label="Reading" value={p.reading} onChange={(v) => setPillar(i, 'reading', v)} />
                          </div>
                          <Field label="ชื่อ" value={p.title} onChange={(v) => setPillar(i, 'title', v)} />
                          <Field label="คำอธิบาย" value={p.desc} onChange={(v) => setPillar(i, 'desc', v)} rows={2} />
                        </div>
                      ))}
                    </div>
                    <SaveBtn sKey="philosophy" data={philoDraft} />
                  </>
                )}

                {key === 'standards' && (
                  <>
                    <div className="grid grid-cols-2 gap-[10px] mb-3">
                      <Field label="Badge" value={stdDraft.badge} onChange={(v) => setStdDraft((d) => ({ ...d, badge: v }))} />
                      <Field label="Title" value={stdDraft.title} onChange={(v) => setStdDraft((d) => ({ ...d, title: v }))} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {stdDraft.values.map((v, i) => (
                        <div key={i} className="bg-washi border-[0.5px] border-shizen-border p-3">
                          <p className="font-shippori text-lg text-shizen-border m-0 mb-[10px]">{v.no}</p>
                          <div className="grid gap-[6px]" style={{ gridTemplateColumns: '60px 1fr' }}>
                            <Field label="ลำดับ" value={v.no} onChange={(val) => setVal(i, 'no', val)} />
                            <Field label="หัวข้อ" value={v.title} onChange={(val) => setVal(i, 'title', val)} />
                          </div>
                          <Field label="คำอธิบาย" value={v.desc} onChange={(val) => setVal(i, 'desc', val)} rows={2} />
                        </div>
                      ))}
                    </div>
                    <SaveBtn sKey="standards" data={stdDraft} />
                  </>
                )}

                {key === 'cta' && (
                  <>
                    <Field label="Badge" value={ctaDraft.badge} onChange={(v) => setCtaDraft((d) => ({ ...d, badge: v }))} />
                    <Field label="Title" value={ctaDraft.title} onChange={(v) => setCtaDraft((d) => ({ ...d, title: v }))} />
                    <Field label="Subtitle" value={ctaDraft.subtitle} onChange={(v) => setCtaDraft((d) => ({ ...d, subtitle: v }))} rows={2} />
                    <div className="grid grid-cols-2 gap-[10px]">
                      <Field label="ปุ่มหลัก" value={ctaDraft.btnPrimary} onChange={(v) => setCtaDraft((d) => ({ ...d, btnPrimary: v }))} />
                      <Field label="ปุ่มรอง" value={ctaDraft.btnSecondary} onChange={(v) => setCtaDraft((d) => ({ ...d, btnSecondary: v }))} />
                    </div>
                    <SaveBtn sKey="cta" data={ctaDraft} />
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}
