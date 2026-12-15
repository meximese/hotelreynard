import { EventCard } from "@/components/event-card";
import { CardGrid } from "@/components/card-grid";
import type { Event, PageSection } from "@/lib/content/types";

export function EventFeedSection({
  section,
  upcomingEvents,
}: {
  section: PageSection;
  upcomingEvents: Event[];
}) {
  const events = upcomingEvents
    .filter((item) => item._type === "event")
    .slice(0, section.limit || 3);
  if (!events.length) {
    return null;
  }

  return (
    <CardGrid intro={section.body}>
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </CardGrid>
  );
}
