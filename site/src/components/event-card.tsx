import { eventLabel, formatEventDate } from "../../../shared/events";
import type { Event } from "@/lib/content/types";
import { ContentCard } from "@/components/content-card";
import { BuiLink } from "@/components/ui/actions";
import {
  cleanStegaString,
  createSanityDataAttribute,
} from "@/lib/sanity/preview";

export function EventCard({ event }: { event: Event }) {
  return (
    <ContentCard
      image={event.heroImage}
      eyebrow={eventLabel(
        cleanStegaString(event.eventType || ""),
        cleanStegaString(event.status || ""),
      )}
      title={event.title}
      description={formatEventDate(event.startDateTime, event.endDateTime)}
      sanityData={createSanityDataAttribute({
        id: event._id,
        type: event._type,
        path: ["title"],
      })}
    >
      <BuiLink
        href={`/events/${cleanStegaString(event.slug.current)}`}
        className="text-link"
      >
        View event
      </BuiLink>
    </ContentCard>
  );
}
