export function SkeletonCard({ className = '' }) {
  return (
    <div className={`glass-card p-5 ${className}`}>
      <div className="skeleton h-4 w-24 rounded mb-3" />
      <div className="skeleton h-10 w-32 rounded mb-2" />
      <div className="skeleton h-3 w-full rounded mb-1.5" />
      <div className="skeleton h-3 w-3/4 rounded" />
    </div>
  );
}

export function SkeletonGauge() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="skeleton w-48 h-32 rounded-xl" />
      <div className="skeleton w-32 h-8 rounded-full" />
    </div>
  );
}
