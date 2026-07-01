import { roleApi, type CmsRole } from '../lib/api'
import { useFetch, useAction } from '../lib/apiFetch'

export function useCmsRoles() {
  const { data, loading, refetch } = useFetch(() => roleApi.list(), [])

  const create = useAction((d: { name: string; code: string; description?: string; permissions?: string[] }) =>
    roleApi.create(d))
  const update = useAction((id: string, d: { name?: string; description?: string; permissions?: string[] }) =>
    roleApi.update(id, d))
  const remove = useAction((id: string) => roleApi.remove(id))

  return {
    roles: (data?.data ?? []) as CmsRole[],
    loading,
    refetch,
    create,
    update,
    remove,
  }
}
