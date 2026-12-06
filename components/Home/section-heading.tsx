import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  align = "left",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        centered
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto")}>
        {eyebrow && (
          <p
            className={cn(
              "mb-4 flex items-center gap-3 text-sm font-medium text-gold",
              centered && "justify-center"
            )}
          >
            <span aria-hidden className="h-px w-10 bg-gold" />
            {eyebrow}
            {centered && <span aria-hidden className="h-px w-10 bg-gold" />}
          </p>
        )}
        <h2>{title}</h2>
        {description && (
          <p className="mt-4 text-muted-foreground">{description}</p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 border-b border-gold/40 pb-1 text-sm font-medium text-gold transition-colors duration-300 hover:border-gold"
        >
          {linkLabel}
          <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}