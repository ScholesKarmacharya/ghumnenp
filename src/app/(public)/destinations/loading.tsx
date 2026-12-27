import { T } from "@/components/discovery/locale";
export default function DestinationLoading() {
  return (
    <main
      id="main-content"
      aria-busy="true"
      aria-label="Loading destinations"
      className="home-container space-y-6 py-10"
    >
      <p role="status" className="text-muted">
        <T>{"Loading destination guides…"}</T>
      </p>
      <div className="h-20 max-w-xl rounded-control bg-home-inset" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="aspect-[4/5] rounded-card border border-border bg-home-inset"
          />
        ))}
      </div>
    </main>
  );
}
