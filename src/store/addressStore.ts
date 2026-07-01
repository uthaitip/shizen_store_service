import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Address } from '../types'

interface AddressState {
  addresses: Address[]
  add: (a: Omit<Address, 'id'>) => void
  update: (id: string, a: Omit<Address, 'id'>) => void
  remove: (id: string) => void
  setDefault: (id: string) => void
}

export const useAddressStore = create<AddressState>()(
  persist(
    (set) => ({
      addresses: [],

      add: (a) =>
        set((s) => {
          const id = crypto.randomUUID()
          const isDefault = a.isDefault || s.addresses.length === 0
          const updated = isDefault
            ? s.addresses.map((x) => ({ ...x, isDefault: false }))
            : s.addresses
          return { addresses: [...updated, { ...a, id, isDefault }] }
        }),

      update: (id, a) =>
        set((s) => ({
          addresses: s.addresses.map((x) => {
            if (x.id !== id) return a.isDefault ? { ...x, isDefault: false } : x
            return { ...a, id }
          }),
        })),

      remove: (id) =>
        set((s) => {
          const remaining = s.addresses.filter((x) => x.id !== id)
          const hadDefault = s.addresses.find((x) => x.id === id)?.isDefault
          if (hadDefault && remaining.length > 0) remaining[0].isDefault = true
          return { addresses: remaining }
        }),

      setDefault: (id) =>
        set((s) => ({
          addresses: s.addresses.map((x) => ({ ...x, isDefault: x.id === id })),
        })),
    }),
    { name: 'address-storage', version: 1 }
  )
)
