import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { Reveal } from "./Books/reveal";

export function CtaBanner() {
  return (
    <section className="pb-20 lg:pb-32">
      <div className="container-luxe">
        <Reveal>
          <div
            className="relative isolate overflow-hidden rounded-xl border border-gold/30 px-6 py-16 text-center md:px-16 md:py-20"
            style={{
              background:
                "radial-gradient(70% 90% at 50% 0%, color-mix(in srgb, var(--gold) 22%, transparent), transparent 70%), var(--card)",
            }}
          >
            <p className="text-xs uppercase tracking-[0.3em] text-gold">
              Give a story
            </p>
            <h2 className="mx-auto mt-4 max-w-2xl">
              The perfect gift is already on our shelf.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
              Pick a book, add a personal note, and we will wrap it and deliver
              it for you.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href="/books" className="btn-gold">
                Start shopping
                <FiArrowRight />
              </Link>
              <Link href="/bestsellers" className="btn-outline">
                See bestsellers
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}