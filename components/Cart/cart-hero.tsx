import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";
import { SectionHeading } from "../Home/section-heading";

export function CartHero({ count }: { count: number }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-gold/15">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 80% at 80% 20%, color-mix(in srgb, var(--gold) 18%, transparent), transparent 70%)",
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-10 -left-4 -z-10 select-none whitespace-nowrap font-serif text-[8rem] leading-none text-gold/[0.06] sm:text-[13rem] lg:text-[16rem]"
      >
        Your bag
      </span>

      <div className="container-luxe py-12 lg:py-16">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-gold">
            Home
          </Link>
          <FiChevronRight className="size-3.5" />
          <span className="text-foreground">Cart</span>
        </nav>

        <SectionHeading
          className="mt-8"
          eyebrow="Your selection"
          title="Shopping bag"
          description={`${count} ${count === 1 ? "title" : "titles"} in your bag`}
          href="/books"
          linkLabel="Continue shopping"
        />
      </div>
    </section>
  );
}
