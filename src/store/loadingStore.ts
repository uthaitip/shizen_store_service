import { create } from 'zustand'

interface LoadingState {
  count: number
  isLoading: boolean
  show: () => void
  hide: () => void
}

export const useLoadingStore = create<LoadingState>()((set) => ({
  count: 0,
  isLoading: false,
  show: () => set((s) => ({ count: s.count + 1, isLoading: true })),
  hide: () => set((s) => {
    const count = Math.max(0, s.count - 1)
    return { count, isLoading: count > 0 }
  }),
}))
