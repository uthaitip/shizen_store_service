import { useState, useEffect } from 'react'
import { useCartStore } from '../store/cartStore'
import { productsApi } from '../lib/api'
import { Product } from '../types'

export function useProduct(id: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState(false)
  const { addItem, openDrawer } = useCartStore()

  useEffect(() => {
    if (!id) { setLoading(false); return }
    productsApi.detail(id)
      .then((res) => setProduct(res))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = () => {
    if (!product) return
    addItem(product)
    openDrawer()
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return { product, loading, added, handleAddToCart }
}
