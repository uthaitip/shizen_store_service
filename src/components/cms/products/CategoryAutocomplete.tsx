import { useState, useEffect, useRef } from 'react'
import { categoryApi } from '../../../lib/api'
import { useFetch } from '../../../lib/apiFetch'

interface Props {
  value: string
  onChange: (v: string) => void
}

export default function CategoryAutocomplete({ value, onChange }: Props) {
  const { data } = useFetch(() => categoryApi.list({ page: 1, limit: 0 }), [])
  const allCategories = (data?.data ?? []).map((c) => c.name)

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setQuery(value) }, [value])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const filtered = query.trim()
    ? allCategories.filter((c) => c.toLowerCase().includes(query.toLowerCase()))
    : allCategories

  const handleInput = (v: string) => {
    setQuery(v)
    onChange(v)
    setOpen(true)
  }

  const handleSelect = (name: string) => {
    setQuery(name)
    onChange(name)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        value={query}
        onChange={(e) => handleInput(e.target.value)}
        onFocus={() => setOpen(true)}
        className="w-full px-[12px] py-[8px] text-xs border border-shizen-border bg-washi text-ink outline-none"
        style={{ borderWidth: '0.5px' }}
        autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <div
          className="absolute top-full left-0 right-0 z-10 bg-white border border-shizen-border border-t-0 max-h-[180px] overflow-y-auto shadow-lg"
          style={{ borderWidth: '0.5px' }}
        >
          {filtered.map((name) => (
            <div
              key={name}
              onMouseDown={() => handleSelect(name)}
              className="px-[12px] py-[8px] text-xs text-ink cursor-pointer border-b border-shizen-border hover:bg-washi"
              style={{ borderWidth: '0.5px' }}
            >
              {name}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
