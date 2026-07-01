import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { productsApi } from '../lib/api'
import { Product } from '../types'

export const PAGE_SIZE = 8

export function useProducts() {
  const [searchParams] = useSearchParams()

  const urlCategory   = searchParams.get('category')   ?? ''
  const urlCollection = searchParams.get('collection') ?? ''

  const [products, setProducts]             = useState<Product[]>([])
  const [total, setTotal]                   = useState(0)
  const [categories, setCategories]         = useState<string[]>([])
  const [loading, setLoading]               = useState(true)
  const [search, setSearch]                 = useState('')
  const [activeCategory, setActiveCategory] = useState(urlCategory)
  const [activeCollection, setActiveCollection] = useState(urlCollection)
  const [page, setPage]                     = useState(1)

  useEffect(() => {
    setActiveCategory(urlCategory)
    setActiveCollection(urlCollection)
    setPage(1)
  }, [urlCategory, urlCollection])

  useEffect(() => {
    setLoading(true)
    productsApi.list({
      search:     search          || undefined,
      category:   activeCategory  || undefined,
      collection: activeCollection || undefined,
      page,
      limit: PAGE_SIZE,
    })
      .then((res) => {
        setProducts(res.data ?? [])
        setTotal(res.pagination?.total ?? 0)
        if (!search && !activeCategory && !activeCollection && page === 1) {
          setCategories([...new Set((res.data ?? []).map((p) => p.category).filter(Boolean))])
        }
      })
      .finally(() => setLoading(false))
  }, [search, activeCategory, activeCollection, page])

  const handleSearch     = (v: string) => { setSearch(v);          setPage(1) }
  const handleCategory   = (v: string) => { setActiveCategory(v);  setPage(1) }
  const clearCollection  = ()          => { setActiveCollection(''); setPage(1) }

  return {
    products, total, loading, categories,
    search, activeCategory, activeCollection,
    page,
    handleSearch, handleCategory, setPage, clearCollection,
  }
}
