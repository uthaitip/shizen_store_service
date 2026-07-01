import { useState } from 'react'
import { useCartStore } from '../store/cartStore'
import { ordersApi } from '../lib/api'
import { Address } from '../types'

export function useCheckout() {
  const { items, totalPrice, clearCart } = useCartStore()
  const [pageStep, setPageStep] = useState<'checkout' | 'success'>('checkout')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')

  const total = totalPrice()

  const handleSubmit = async (
    e: React.FormEvent,
    selectedAddr: Address | null,
    paymentMethod: string,
  ) => {
    e.preventDefault()
    if (!selectedAddr || !paymentMethod) return
    setError('')
    setLoading(true)
    try {
      await ordersApi.place({
        items: items.map((i) => ({ productId: String(i.product.id), quantity: i.quantity })),
        shippingAddress: { name: selectedAddr.name, phone: selectedAddr.phone, address: selectedAddr.address },
        paymentMethod,
        note,
      })
      clearCart()
      setPageStep('success')
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
    } finally {
      setLoading(false)
    }
  }

  return { items, total, pageStep, loading, error, note, setNote, handleSubmit }
}
