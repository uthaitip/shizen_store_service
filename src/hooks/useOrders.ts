import { useState, useEffect } from 'react'
import { ordersApi } from '../lib/api'
import { Order } from '../types'

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ordersApi.list()
      .then((res) => setOrders((res as { data: Order[] }).data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return { orders, loading, setOrders }
}
