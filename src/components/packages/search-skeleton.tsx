import { Skeleton } from "@/components/ui/loading-state";

export function PackageSearchSkeleton() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-w-0 pb-16"
      aria-busy="true"
    >
      <p role="status" className="sr-only">
        Loading travel packages…
      </p>
      <div aria-hidden="true">
        <div className="border-b border-border bg-home-inset py-7 sm:py-8">
          <div className="home-container space-y-4">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-12 w-3/4 max-w-2xl" />
            <Skeleton className="h-5 w-full max-w-3xl" />
            <Skeleton className="h-5 w-2/3" />
          </div>
        </div>
        <div className="home-container mt-6 grid min-w-0 grid-cols-1 items-start gap-6 lg:mt-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8">
          <div className="space-y-5 rounded-card border border-border bg-white p-5">
            <Skeleton className="h-control w-full lg:h-7 lg:w-3/4" />
            <div className="hidden space-y-5 lg:block">
              {[0, 1, 2, 3, 4, 5].map((id) => (
                <Skeleton key={id} className="h-control" />
              ))}
            </div>
          </div>
          <div className="min-w-0 space-y-6">
            <div className="space-y-3 rounded-card border border-border bg-white p-5">
              <Skeleton className="h-7 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
            </div>
            <div
              className="grid grid-cols-1 gap-5 md:grid-cols-2"
              data-results-skeleton
            >
              {[0, 1, 2, 3, 4, 5].map((id) => (
                <div
                  key={id}
                  className="overflow-hidden rounded-card border border-border bg-white"
                >
                  <Skeleton className="aspect-[16/10] rounded-none" />
                  <div className="space-y-4 p-5 sm:p-6">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-14" />
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-12" />
                    <Skeleton className="h-16" />
                    <Skeleton className="h-20" />
                    <Skeleton className="h-control" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
