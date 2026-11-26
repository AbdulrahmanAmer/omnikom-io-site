import { CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { bookingUrl, onBookClick, type BookingPrefill } from "@/lib/booking";

export const BOOK_LABEL = "Book a 15-min call";

/** The booking button: a real link to the Cal.com page (new tab), upgraded to Cal.com's popup on a plain click. */
export function BookButton({
  className,
  variant = "outline",
  size,
  prefill,
  label = BOOK_LABEL,
}: {
  className?: string;
  variant?: "default" | "outline";
  size?: "default" | "sm";
  prefill?: BookingPrefill;
  label?: string;
}) {
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <a
        href={bookingUrl(prefill)}
        target="_blank"
        rel="noopener"
        data-book="cal"
        onClick={(event) => onBookClick(event, prefill)}
      >
        <CalendarDays aria-hidden="true" /> {label}
      </a>
    </Button>
  );
}
