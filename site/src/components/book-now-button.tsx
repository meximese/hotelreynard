import { BookNowButtonClient } from "@/components/book-now-button-client";

export function BookNowButton({
  className,
  label = "Book Now",
  onRequestOpen,
}: {
  className?: string;
  label?: string;
  onRequestOpen?: (open: () => void) => void;
}) {
  return <BookNowButtonClient className={className} label={label} onRequestOpen={onRequestOpen} />;
}
