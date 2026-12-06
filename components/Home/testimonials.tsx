import { FiStar } from "react-icons/fi";
import { Reveal } from "./Books/reveal";
import { SectionHeading } from "./section-heading";

const testimonials = [
  {
    name: "Ayesha Rahman",
    role: "Verified buyer",
    text: "The book came wrapped beautifully and the condition was perfect. I ordered a second one for my sister the same week.",
  },
  {
    name: "Imran Hossain",
    role: "Verified buyer",
    text: "Great selection and quick delivery. It is rare to find rare editions at fair prices in one place.",
  },
  {
    name: "Nusrat Jahan",
    role: "Verified buyer",
    text: "Easy checkout, careful packaging, and the support team answered my question within minutes.",
  },
];

export function Testimonials() {
  return (
    <section className="section-luxe">
      <div className="container-luxe">
        <Reveal>
          <SectionHeading
            eyebrow="Reviews"
            title="Loved by readers"
            align="center"
          />
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <figure className="card-luxe flex h-full flex-col p-8">
                <div className="flex gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <FiStar key={s} className="fill-current" />
                  ))}
                </div>
                <blockquote className="mt-5 flex-1 text-muted-foreground">
                  “{t.text}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-gold font-serif text-background">
                    {t.name.charAt(0)}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{t.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {t.role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}