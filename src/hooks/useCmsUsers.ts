import { useState, useEffect } from 'react'
import { useFetch, useAction } from '../lib/apiFetch'
import { cmsUserApi, roleApi, authApi } from '../lib/api'

export interface CmsUser {
  _id: string
  name: string
  email: string
  initials: string
  role: { _id: string; name: string }
  status: 'active' | 'banned'
  isSystem?: boolean
  createdAt: string
  orderCount?: number
}

export interface CmsRole {
  _id: string
  name: string
}

const LIMIT = 10

export function useCmsUsers() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [sortBy, setSortBy] = useState<'createdAt' | 'name'>('createdAt')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1) }, 350)
    return () => clearTimeout(t)
  }, [searchInput])

  const setSearchWrapper = (v: string) => setSearchInput(v)
  const setFilter = (v: string) => { setFilterRole(v); setPage(1) }

  const { data: usersData, loading, refetch } = useFetch(
    () => cmsUserApi.list({
      search: search || undefined,
      role: filterRole !== 'all' ? filterRole : undefined,
      sort: sortBy,
      dir: sortDir,
      page,
      limit: LIMIT,
    }),
    [search, filterRole, sortBy, sortDir, page],
  )

  const { data: rolesData } = useFetch(() => roleApi.list())

  const users: CmsUser[] = usersData?.data ?? []
  const roles: CmsRole[] = (rolesData?.data ?? []).map(r => ({ _id: r._id, name: r.name }))
  const total = usersData?.pagination?.total ?? 0
  const totalPages = Math.ceil(total / LIMIT) || 1

  const updateRoleAction = useAction((id: string, roleId: string) => cmsUserApi.updateRole(id, roleId))
  const updateStatusAction = useAction((id: string, status: string) => cmsUserApi.updateStatus(id, status))

  const addUser = async (data: { name: string; email: string; password: string; roleId: string }): Promise<boolean> => {
    try {
      await authApi.register(data.name, data.email, data.password, data.roleId)
      refetch()
      return true
    } catch {
      return false
    }
  }

  const updateRole = async (id: string, roleId: string) => {
    await updateRoleAction.execute(id, roleId)
    refetch()
  }

  const updateStatus = async (id: string, status: 'active' | 'banned') => {
    await updateStatusAction.execute(id, status)
    refetch()
  }

  const toggleSort = (col: string) => {
    const key = col as 'createdAt' | 'name'
    if (sortBy === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(key); setSortDir('desc') }
    setPage(1)
  }

  return {
    users, roles, loading, total, totalPages, page, setPage, limit: LIMIT,
    search: searchInput, setSearch: setSearchWrapper,
    filterRole, setFilterRole: setFilter,
    sortBy, sortDir, toggleSort,
    addUser, updateRole, updateStatus,
  }
}
