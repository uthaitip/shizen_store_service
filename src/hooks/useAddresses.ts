import { addressApi } from '../lib/api'
import { type Address } from '../types'
import { useFetch, useAction } from '../lib/apiFetch'

function toAddress(e: { _id: string; label: 'บ้าน' | 'ที่ทำงาน' | 'อื่นๆ'; name: string; phone: string; address: string; note: string; isDefault: boolean }): Address {
  return { id: e._id, label: e.label, name: e.name, phone: e.phone, address: e.address, note: e.note, isDefault: e.isDefault }
}

export function useAddresses() {
  const { data, loading, refetch } = useFetch(() => addressApi.list())

  const addresses: Address[] = (data?.data ?? []).map(toAddress)

  const createAction = useAction((body: Omit<Address, 'id'>) => addressApi.create({ ...body }))
  const updateAction = useAction((id: string, body: Omit<Address, 'id'>) => addressApi.update(id, body))
  const removeAction = useAction((id: string) => addressApi.remove(id))
  const defaultAction = useAction((id: string) => addressApi.setDefault(id))

  const add = async (body: Omit<Address, 'id'>): Promise<boolean> => {
    const res = await createAction.execute(body)
    if (res !== null) { refetch(); return true }
    return false
  }

  const edit = async (id: string, body: Omit<Address, 'id'>): Promise<boolean> => {
    const res = await updateAction.execute(id, body)
    if (res !== null) { refetch(); return true }
    return false
  }

  const remove = async (id: string): Promise<boolean> => {
    const res = await removeAction.execute(id)
    if (res !== null) { refetch(); return true }
    return false
  }

  const setDefault = async (id: string): Promise<void> => {
    await defaultAction.execute(id)
    refetch()
  }

  return { addresses, loading, add, edit, remove, setDefault }
}
