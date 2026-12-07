export function CartSkeleton() {
  return (
    <section aria-hidden className="section-luxe">
      <div className="container-luxe">
        <div className="skeleton h-12 w-64 rounded-full" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div className="space-y-5">
            <div className="skeleton h-24 rounded-2xl" />
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-40 rounded-2xl" />
            ))}
          </div>
          <div className="skeleton h-[32rem] rounded-2xl" />
        </div>
      </div>
    </section>
  );
}