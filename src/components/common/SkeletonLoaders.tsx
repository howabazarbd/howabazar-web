export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="mx-auto max-w-[1400px] px-3 py-4" aria-busy="true" aria-label="Loading">
      <div className="mb-4 h-6 w-44 animate-pulse rounded bg-gray-200" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-xl border border-gray-100 bg-white">
            <div className="aspect-square animate-pulse bg-gray-200" />
            <div className="space-y-2 p-3">
              <div className="h-3.5 animate-pulse rounded bg-gray-200" />
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-gray-200" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="mx-auto grid max-w-[1200px] gap-6 px-3 py-4 md:grid-cols-2" aria-busy="true" aria-label="Loading">
      <div className="aspect-square animate-pulse rounded-xl bg-gray-200" />
      <div className="space-y-3">
        <div className="h-7 animate-pulse rounded bg-gray-200" />
        <div className="h-5 w-1/3 animate-pulse rounded bg-gray-200" />
        <div className="h-10 w-1/2 animate-pulse rounded bg-gray-200" />
        <div className="h-24 animate-pulse rounded bg-gray-200" />
        <div className="h-12 animate-pulse rounded-xl bg-gray-200" />
      </div>
    </div>
  );
}
