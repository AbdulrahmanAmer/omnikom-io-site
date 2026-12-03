import { CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { openBookingWizard, type WizardPrefill } from "@/lib/booking-wizard";

export const BOOK_LABEL = "Book a 15-min call";

/** The booking button: opens the booking pop-up (details first, calendar last). It never links to Cal.com; with
    JavaScript off, or a Ctrl/middle click, it is a plain link to the Get Started page. */
export function BookButton({
  className,
  variant = "outline",
  size,
  prefill,
  label = BOOK_LABEL,
  step,
}: {
  className?: string;
  variant?: "default" | "outline";
  size?: "default" | "sm" | "lg";
  prefill?: WizardPrefill | undefined;
  label?: string;
  /** 3 = straight to the calendar (only with a saved lead id) */
  step?: 1 | 3;
}) {
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <a
        href="/get-started"
        data-book="wizard"
        onClick={(event) => {
          if (event.defaultPrevented || event.button !== 0) return;
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          if (openBookingWizard({ prefill, step })) event.preventDefault();
        }}
      >
        <CalendarDays aria-hidden="true" /> {label}
      </a>
    </Button>
  );
}
