export default function LoadingPanel({ label = "Loading your style space…", rows = 3 }) {
  return (
    <div className="page-wrap" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="flex flex-col gap-3">
        <div className="skeleton h-3 w-28" />
        <div className="skeleton h-10 w-72 max-w-full" />
        <div className="skeleton h-3 w-full max-w-xl" />
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="editorial-card p-4">
            <div className="skeleton h-36 w-full" />
            <div className="skeleton mt-4 h-3 w-24" />
            <div className="skeleton mt-2 h-5 w-3/4" />
            <div className="skeleton mt-2 h-3 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
