import { useEffect, useState } from 'react'
import { categoryApi, type Category } from '../lib/api'
import { useFetch, useAction } from '../lib/apiFetch'

const PAGE_SIZE = 5

export function useCmsCategories() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1) }, 350)
    return () => clearTimeout(t)
  }, [search])

  const { data, loading, refetch } = useFetch(
    () => categoryApi.list({ search: debouncedSearch || undefined, page, limit: PAGE_SIZE }),
    [page, debouncedSearch],
  )

  const create = useAction(categoryApi.create)
  const update = useAction(
    (id: string, body: { name?: string; code?: string; description?: string }) => categoryApi.update(id, body)
  )
  const remove = useAction((id: string) => categoryApi.remove(id))

  return {
    categories: (data?.data ?? []) as Category[],
    total: data?.pagination?.total ?? 0,
    loading,
    page,
    pageSize: PAGE_SIZE,
    search,
    setPage,
    setSearch,
    refetch,
    create,
    update,
    remove,
  }
}
