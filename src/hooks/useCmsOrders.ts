import { useState } from 'react'
import { useFetch, useAction } from '../lib/apiFetch'
import { cmsOrdersApi, type CmsOrder } from '../lib/api'

type OrderStatus = CmsOrder['status']

export type { CmsOrder }

export function useCmsOrders(params?: { status?: string; page?: number; limit?: number }) {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all')

  const { data, loading, refetch } = useFetch(
    () => cmsOrdersApi.list({
      status: statusFilter !== 'all' ? statusFilter : undefined,
      page: params?.page,
      limit: params?.limit ?? 20,
    }),
    [statusFilter, params?.page],
  )

  const updateStatusAction = useAction((id: string, status: string, tracking?: { provider?: string; number?: string }) =>
    cmsOrdersApi.updateStatus(id, status, tracking)
  )

  const orders: CmsOrder[] = data?.data ?? []
  const total = data?.pagination?.total ?? 0

  const counts = {
    all:       total,
    pending:   orders.filter((o) => o.status === 'pending').length,
    confirmed: orders.filter((o) => o.status === 'confirmed').length,
    packing:   orders.filter((o) => o.status === 'packing').length,
    shipped:   orders.filter((o) => o.status === 'shipped').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
  }

  const updateStatus = async (id: string, status: OrderStatus, tracking?: { provider?: string; number?: string }) => {
    await updateStatusAction.execute(id, status, tracking)
    refetch()
  }

  return {
    orders,
    allOrders: orders,
    total,
    loading,
    statusFilter,
    setStatusFilter,
    counts,
    updateStatus,
    refetch,
  }
}
