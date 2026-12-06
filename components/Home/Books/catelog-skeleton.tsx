export function CatalogSkeleton() {
  return (
    <div aria-hidden className="mt-10">
      <div className="skeleton h-12 w-full rounded-full md:max-w-md" />
      <div className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="skeleton h-[36rem] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}