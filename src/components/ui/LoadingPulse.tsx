export default function LoadingPulse() {
  return (
    <div className="flex flex-col items-center justify-center py-32 gap-6">
      <div className="font-shippori text-2xl text-primary">自然</div>
      <div className="w-24 h-px overflow-hidden bg-shizen-border">
        <div
          className="h-full bg-primary"
          style={{ animation: 'loader-fill 1.2s cubic-bezier(0.4,0,0.2,1) infinite' }}
        />
      </div>
      <style>{`
        @keyframes loader-fill {
          0%   { width: 0%;   margin-left: 0; }
          50%  { width: 100%; margin-left: 0; }
          100% { width: 0%;   margin-left: 100%; }
        }
      `}</style>
    </div>
  )
}
