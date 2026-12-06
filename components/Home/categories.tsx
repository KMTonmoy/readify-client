import Link from "next/link";
import {
  FiBookOpen,
  FiCompass,
  FiCpu,
  FiFeather,
  FiHeart,
  FiTrendingUp,
} from "react-icons/fi";
 import { SectionHeading } from "./section-heading";
import { Reveal } from "./Books/reveal";

const categories = [
  { slug: "fiction", label: "Fiction", count: "420 titles", icon: FiBookOpen },
  { slug: "self-help", label: "Self Help", count: "310 titles", icon: FiHeart },
  { slug: "business", label: "Business & Money", count: "260 titles", icon: FiTrendingUp },
  { slug: "poetry", label: "Poetry", count: "140 titles", icon: FiFeather },
  { slug: "technology", label: "Technology", count: "190 titles", icon: FiCpu },
  { slug: "adventure", label: "Adventure", count: "170 titles", icon: FiCompass },
];

export function Categories() {
  return (
    <section className="section-luxe">
      <div className="container-luxe">
        <Reveal>
          <SectionHeading
            eyebrow="Browse"
            title="Shop by category"
            href="/categories"
            linkLabel="All categories"
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map(({ slug, label, count, icon: Icon }, i) => (
            <Reveal key={slug} delay={i * 0.06}>
              <Link
                href={`/categories/${slug}`}
                className="card-luxe group flex h-full flex-col items-center px-4 py-8 text-center"
              >
                <span className="grid size-14 place-items-center rounded-full border border-gold/40 text-gold transition-colors duration-500 group-hover:bg-gold group-hover:text-background">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-5 text-lg">{label}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{count}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}