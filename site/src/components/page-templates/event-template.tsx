import { eventLabel, formatEventDate } from "../../../../shared/events";
import { ContentPageTemplate } from "./content-page-template";
import type { Event } from "@/lib/content/types";
import { cleanStegaString } from "@/lib/sanity/preview";

export function EventTemplate({
  event,
  upcomingEvents,
}: {
  event: Event;
  upcomingEvents?: Event[];
}) {
  const category = eventLabel(
    cleanStegaString(event.eventType || ""),
    cleanStegaString(event.status || ""),
  );
  const schedule = formatEventDate(
    event.startDateTime,
    event.endDateTime,
    "dateTime",
  );

  return (
    <ContentPageTemplate
      page={event}
      eyebrow={[category, schedule].filter(Boolean).join(" · ")}
      upcomingEvents={upcomingEvents}
    />
  );
}
