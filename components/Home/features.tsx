import { FiGift, FiRefreshCw, FiShield, FiTruck } from "react-icons/fi";
import { Reveal } from "./Books/reveal";

const features = [
  {
    icon: FiGift,
    title: "Gift-ready packaging",
    text: "Every order arrives wrapped and ready to give.",
  },
  {
    icon: FiTruck,
    title: "Fast delivery",
    text: "Tracked shipping straight to your door.",
  },
  {
    icon: FiRefreshCw,
    title: "Easy returns",
    text: "Changed your mind? Return within 7 days.",
  },
  {
    icon: FiShield,
    title: "Secure checkout",
    text: "Your payment details stay protected.",
  },
];

export function Features() {
  return (
    <section className="border-y border-border">
      <div className="container-luxe grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.08}>
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/40 text-gold">
                <Icon className="size-5" />
              </span>
              <div>
                <h3 className="text-lg">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}