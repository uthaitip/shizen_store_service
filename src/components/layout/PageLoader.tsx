export default function PageLoader() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-washi">
      {/* Logo */}
      <div className="flex items-baseline gap-2 mb-12">
        <span className="font-shippori text-4xl font-semibold text-primary">
          自然
        </span>
        <span className="text-lg font-medium tracking-widest uppercase text-ink">
          Shizen
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-32 h-px overflow-hidden bg-shizen-border">
        <div className="h-full bg-primary page-loader-bar" />
      </div>

      <style>{`
        .page-loader-bar {
          width: 0%;
          animation: loader-fill 1.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        @keyframes loader-fill {
          0%   { width: 0%; opacity: 1; }
          80%  { width: 100%; opacity: 1; }
          100% { width: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  )
}
