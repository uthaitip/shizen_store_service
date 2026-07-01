import http from './httpClient'
import type { AxiosRequestConfig } from 'axios'
import { useState, useEffect, useRef, useCallback, type DependencyList } from 'react'

type Options = Omit<AxiosRequestConfig, 'url' | 'method' | 'data' | 'params'>

function extractError(err: unknown): string {
  return (
    (err as { response?: { data?: { message?: string } } })
      ?.response?.data?.message ?? 'เกิดข้อผิดพลาด'
  )
}

function appFetch<T>(url: string, config: AxiosRequestConfig = {}): Promise<T> {
  return http.request<T>({ url, ...config }).then(r => r.data)
}

export function apiFetchGet<T>(url: string, params?: Record<string, unknown>, options: Options = {}): Promise<T> {
  return appFetch<T>(url, { method: 'GET', params, ...options })
}

export function apiFetchPost<T>(url: string, body: unknown = {}, options: Options = {}): Promise<T> {
  return appFetch<T>(url, { method: 'POST', data: body, ...options })
}

export function apiFetchPut<T>(url: string, id: string, body: unknown = {}, options: Options = {}): Promise<T> {
  return appFetch<T>(`${url}/${id}`, { method: 'PUT', data: body, ...options })
}

export function apiFetchPatch<T>(url: string, id: string, body: unknown = {}, options: Options = {}): Promise<T> {
  return appFetch<T>(`${url}/${id}`, { method: 'PATCH', data: body, ...options })
}

export function apiFetchPatchNoId<T>(url: string, body: unknown = {}, options: Options = {}): Promise<T> {
  return appFetch<T>(url, { method: 'PATCH', data: body, ...options })
}

export function apiFetchDelete<T = void>(url: string, id: string, options: Options = {}): Promise<T> {
  return appFetch<T>(`${url}/${id}`, { method: 'DELETE', ...options })
}

export function useFetchGet<T>(
  url: string,
  params?: Record<string, unknown>,
  deps: DependencyList = [],
  options: Options = {},
) {
  const [data, setData]       = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  const ref = useRef({ params, options })
  ref.current = { params, options }

  const run = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError(null)
    try {
      const res = await apiFetchGet<T>(url, ref.current.params, { ...ref.current.options, signal })
      setData(res); setLoading(false)
    } catch (err) {
      if (!signal?.aborted) { setError(extractError(err)); setLoading(false) }
    }
  }, [url]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const ctrl = new AbortController()
    run(ctrl.signal)
    return () => ctrl.abort()
  }, [run, ...deps]) // eslint-disable-line react-hooks/exhaustive-deps

  return { data, loading, error, refetch: () => run() }
}

export function useFetchPost<T>(url: string, options: Options = {}) {
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  const execute = useCallback(async (body: unknown): Promise<T | null> => {
    setLoading(true); setError(null)
    try {
      const res = await apiFetchPost<T>(url, body, options)
      setLoading(false); return res
    } catch (err) {
      setError(extractError(err)); setLoading(false); return null
    }
  }, [url]) // eslint-disable-line react-hooks/exhaustive-deps

  return { execute, loading, error }
}

export function useFetchPut<T>(url: string, options: Options = {}) {
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  const execute = useCallback(async (id: string, body: unknown): Promise<T | null> => {
    setLoading(true); setError(null)
    try {
      const res = await apiFetchPut<T>(url, id, body, options)
      setLoading(false); return res
    } catch (err) {
      setError(extractError(err)); setLoading(false); return null
    }
  }, [url]) // eslint-disable-line react-hooks/exhaustive-deps

  return { execute, loading, error }
}

export function useFetchPatch<T>(url: string, options: Options = {}) {
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  const execute = useCallback(async (id: string, body: unknown): Promise<T | null> => {
    setLoading(true); setError(null)
    try {
      const res = await apiFetchPatch<T>(url, id, body, options)
      setLoading(false); return res
    } catch (err) {
      setError(extractError(err)); setLoading(false); return null
    }
  }, [url]) // eslint-disable-line react-hooks/exhaustive-deps

  return { execute, loading, error }
}

export function useFetchDelete<T = void>(url: string, options: Options = {}) {
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  const execute = useCallback(async (id: string): Promise<T | null> => {
    setLoading(true); setError(null)
    try {
      const res = await apiFetchDelete<T>(url, id, options)
      setLoading(false); return res
    } catch (err) {
      setError(extractError(err)); setLoading(false); return null
    }
  }, [url]) // eslint-disable-line react-hooks/exhaustive-deps

  return { execute, loading, error }
}

export interface ClientResponse<T> {
  data: T | null
  error: string | null
  status: number
}

async function appFetchClient<T>(config: AxiosRequestConfig): Promise<ClientResponse<T>> {
  try {
    const res = await http.request<T>(config)
    return { data: res.data, error: null, status: res.status }
  } catch (err: unknown) {
    const e = err as { response?: { status?: number; data?: { message?: string } } }
    return {
      data:   null,
      error:  e?.response?.data?.message ?? 'เกิดข้อผิดพลาด',
      status: e?.response?.status ?? 500,
    }
  }
}

export function fetchGetClient<T>(url: string, params?: Record<string, unknown>, options: Options = {}) {
  return appFetchClient<T>({ method: 'GET', url, params, ...options })
}

export function fetchPostClient<T>(url: string, body: unknown = {}, options: Options = {}) {
  return appFetchClient<T>({ method: 'POST', url, data: body, ...options })
}

export function fetchPutClient<T>(url: string, id: string, body: unknown = {}, options: Options = {}) {
  return appFetchClient<T>({ method: 'PUT', url: `${url}/${id}`, data: body, ...options })
}

export function fetchPatchClient<T>(url: string, id: string, body: unknown = {}, options: Options = {}) {
  return appFetchClient<T>({ method: 'PATCH', url: `${url}/${id}`, data: body, ...options })
}

export function fetchDeleteClient<T = void>(url: string, id: string, options: Options = {}) {
  return appFetchClient<T>({ method: 'DELETE', url: `${url}/${id}`, ...options })
}

export function getSuccessData<T>(res: ClientResponse<T>): T | null {
  return res.error ? null : res.data
}

export function getSuccessMessage<T>(res: ClientResponse<T>): string {
  return (res.data as { message?: string })?.message ?? ''
}

export function isError<T>(res: ClientResponse<T>): boolean {
  return !!res.error
}

export function getErrorMessage<T>(res: ClientResponse<T>): string {
  return res.error ?? ''
}

export function useFetch<T>(fetcher: () => Promise<T>, deps: DependencyList = []) {
  const [data, setData]       = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  useEffect(() => {
    let cancelled = false
    setLoading(true); setError(null)
    fetcherRef.current()
      .then(res  => { if (!cancelled) { setData(res); setLoading(false) } })
      .catch(err => { if (!cancelled) { setError(extractError(err)); setLoading(false) } })
    return () => { cancelled = true }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps

  const refetch = useCallback(() => {
    setLoading(true); setError(null)
    fetcherRef.current()
      .then(res  => { setData(res); setLoading(false) })
      .catch(err => { setError(extractError(err)); setLoading(false) })
  }, [])

  return { data, loading, error, refetch }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useAction<TArgs extends any[], TResult>(fn: (...args: TArgs) => Promise<TResult>) {
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const fnRef = useRef(fn)
  fnRef.current = fn

  const execute = useCallback(async (...args: TArgs): Promise<TResult | null> => {
    setLoading(true); setError(null)
    try {
      const res = await fnRef.current(...args)
      setLoading(false); return res
    } catch (err) {
      setError(extractError(err)); setLoading(false); return null
    }
  }, [])

  return { execute, loading, error }
}
