"use client";

import type { Room } from "@/lib/content/types";
import { ContentCard } from "@/components/content-card";
import { BuiLink } from "@/components/ui/actions";
import { createSanityDataAttribute } from "@/lib/sanity/preview";

export function RoomCard({ room }: { room: Room }) {
  const href = room.slug?.current ? `/rooms/${room.slug.current}` : "/rooms";
  const showDetails = room.isPublicPageEnabled !== false;
  const cardAttr =
    room._id && room._type
      ? createSanityDataAttribute({ id: room._id, type: room._type, path: ["title"] })
      : undefined;

  return (
    <ContentCard
      image={room.heroImage}
      eyebrow="Room"
      title={room.title}
      description={room.shortDescription}
      sanityData={cardAttr}
    >
      {room.highlights?.length || showDetails ? (
        <div className="card-meta">
          {room.highlights?.length ? (
            <ul className="tag-list">
              {room.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          ) : null}
          {showDetails ? (
            <BuiLink href={href} className="text-link">
              View room details
            </BuiLink>
          ) : null}
        </div>
      ) : null}
    </ContentCard>
  );
}
