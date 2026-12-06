import { FiStar } from "react-icons/fi";
import { cn } from "@/lib/utils";

type RatingStarsProps = {
  rating: number;
  showValue?: boolean;
  className?: string;
};

export function RatingStars({
  rating,
  showValue = true,
  className,
}: RatingStarsProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        role="img"
        aria-label={`Rated ${rating} out of 5`}
        className="flex gap-0.5"
      >
        {Array.from({ length: 5 }, (_, i) => (
          <FiStar
            key={i}
            className={cn(
              "size-4",
              i < Math.round(rating)
                ? "fill-current text-gold"
                : "text-muted-foreground/40"
            )}
          />
        ))}
      </div>
      {showValue && (
        <span className="text-sm text-muted-foreground">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}