import { useState, useEffect } from 'react'
import { useAddresses } from './useAddresses'

export function useAddressManager() {
  const { addresses, loading, add, edit, remove, setDefault } = useAddresses()

  const [selectedId, setSelectedId]   = useState<string | null>(null)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (!loading && !initialized) {
      setInitialized(true)
      if (addresses.length > 0) {
        const def = addresses.find(a => a.isDefault) ?? addresses[0]
        setSelectedId(def.id)
      }
    }
  }, [loading]) // eslint-disable-line

  useEffect(() => {
    if (initialized && selectedId && !addresses.find(a => a.id === selectedId)) {
      const def = addresses.find(a => a.isDefault) ?? addresses[0] ?? null
      setSelectedId(def?.id ?? null)
    }
  }, [addresses]) // eslint-disable-line

  const selectedAddr = addresses.find(a => a.id === selectedId) ?? null

  return { addresses, loading, selectedId, setSelectedId, selectedAddr, add, edit, remove, setDefault }
}
