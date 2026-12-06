import { Catalog } from "@/components/Home/Books/catalog";
import { CatalogSkeleton } from "@/components/Home/Books/catelog-skeleton";
import { Reveal } from "@/components/Home/Books/reveal";
import { SectionHeading } from "@/components/Home/section-heading";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "All books",
  description:
    "Browse hand-picked fiction, non-fiction and rare editions, delivered in gift-ready packaging.",
};

type BooksPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function BooksPage({ searchParams }: BooksPageProps) {
  return (
    <section className="section-luxe pb-20 pt-12 lg:pb-28 lg:pt-16">
      <div className="container-luxe">
        <Reveal>
          <SectionHeading
            eyebrow="The collection"
            title="All books"
            description="Search the shelves, narrow by category and sort by price or rating."
          />
        </Reveal>

        <Suspense fallback={<CatalogSkeleton />}>
          <Catalog searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
