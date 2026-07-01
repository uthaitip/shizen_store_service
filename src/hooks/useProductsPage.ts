import { useState, useEffect } from 'react'
import { type CmsProduct, type Paginated } from '../lib/api'
import { type ColumnActions } from './useProductColumns'
import { PRODUCT_PAGE_SIZE, PRODUCT_BASE_URL } from '../components/cms/products/constants'
import {
  useFetchGet,
  useFetchPost,
  useFetchPatch,
  useFetchDelete,
  useAction,
  apiFetchPatchNoId,
} from '../lib/apiFetch'


export type ModalState = 'add' | CmsProduct | null

export function useProductsPage() {
  const [page, setPage]   = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const [modal, setModal]               = useState<ModalState>(null)
  const [deleteTarget, setDeleteTarget] = useState<CmsProduct | null>(null)
  const [stockTarget, setStockTarget]   = useState<CmsProduct | null>(null)

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1) }, 350)
    return () => clearTimeout(t)
  }, [search])

  const { data, loading, refetch } = useFetchGet<Paginated<CmsProduct>>(
    '/products',
    { search: debouncedSearch || undefined, page, limit: PRODUCT_PAGE_SIZE },
    [page, debouncedSearch],
  )

  const createProduct      = useFetchPost<CmsProduct>(PRODUCT_BASE_URL)
  const updateProduct      = useFetchPatch<CmsProduct>(PRODUCT_BASE_URL)
  const deleteProduct      = useFetchDelete(PRODUCT_BASE_URL)
  const setFeaturedProduct = useAction((id: string, isFeatured: boolean) =>
    apiFetchPatchNoId<CmsProduct>(`${PRODUCT_BASE_URL}/${id}/featured`, { isFeatured }))
  const adjustProductStock = useAction((id: string, delta: number) =>
    apiFetchPatchNoId<CmsProduct>(`${PRODUCT_BASE_URL}/${id}/stock`, { delta }))

  const handleSave = async (payload: FormData) => {
    if (modal === 'add') {
      const res = await createProduct.execute(payload)
      if (res) { setModal(null); refetch() }
    } else if (modal && typeof modal === 'object') {
      const res = await updateProduct.execute(modal._id, payload)
      if (res) { setModal(null); refetch() }
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const res = await deleteProduct.execute(deleteTarget._id)
    if (res !== null) { setDeleteTarget(null); refetch() }
  }

  const handleToggleFeatured = async (p: CmsProduct) => {
    await setFeaturedProduct.execute(p._id, !p.isFeatured)
    refetch()
  }

  const handleAdjustStock = async (delta: number) => {
    if (!stockTarget) return
    const res = await adjustProductStock.execute(stockTarget._id, delta)
    if (res) { setStockTarget(null); refetch() }
  }

  const savingAction = modal === 'add' ? createProduct : updateProduct

  const columnActions: ColumnActions = {
    onEdit:           (p) => setModal(p),
    onStock:          (p) => setStockTarget(p),
    onDelete:         (p) => setDeleteTarget(p),
    onToggleFeatured: handleToggleFeatured,
  }

  return {
    products: (data?.data ?? []) as CmsProduct[],
    total:    data?.pagination?.total ?? 0,
    loading,
    page,
    pageSize: PRODUCT_PAGE_SIZE,
    search,
    setPage,
    setSearch,

    modal,        setModal,
    deleteTarget, setDeleteTarget,
    stockTarget,  setStockTarget,
    savingAction,

    handleSave,
    handleDelete,
    handleToggleFeatured,
    handleAdjustStock,

    removeAction:      deleteProduct,
    adjustStockAction: adjustProductStock,

    columnActions,
  }
}
