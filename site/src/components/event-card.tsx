"use client";

import type { Event } from "@/lib/content/types";
import { ContentCard } from "@/components/content-card";
import { BuiLink } from "@/components/ui/actions";
import { createSanityDataAttribute } from "@/lib/sanity/preview";

export function EventCard({ event }: { event: Event }) {
  const cardAttr =
    event._id && event._type
      ? createSanityDataAttribute({ id: event._id, type: event._type, path: ["title"] })
      : undefined;

  return (
    <ContentCard
      image={event.heroImage}
      eyebrow={event.venueType || "Event"}
      title={event.title}
      description={event.summary}
      sanityData={cardAttr}
    >
      <BuiLink href={`/events/${event.slug.current}`} className="text-link">
        View event
      </BuiLink>
    </ContentCard>
  );
}
