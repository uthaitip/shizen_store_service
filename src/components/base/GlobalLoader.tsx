import { useLoadingStore } from '../../store/loadingStore'

export default function GlobalLoader() {
  const isLoading = useLoadingStore((s) => s.isLoading)

  return (
    <>
      <style>{`@keyframes gl-spin { to { transform: rotate(360deg) } }`}</style>
      <div
        className={`fixed top-4 right-5 z-[9999] flex items-center gap-2 bg-white border border-shizen-border px-3 py-[6px] pl-[10px] shadow-[0_4px_16px_rgba(0,0,0,0.07)] pointer-events-none transition-[opacity,transform] duration-200 ${isLoading ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1.5'}`}
        style={{ borderWidth: '0.5px' }}
      >
        <div
          className="w-[14px] h-[14px] rounded-full border-[1.5px] border-shizen-border border-t-ink shrink-0"
          style={{ animation: 'gl-spin 0.7s linear infinite' }}
        />
        <span className="text-xs tracking-widest uppercase text-ink-muted whitespace-nowrap">
          Loading
        </span>
      </div>
    </>
  )
}
