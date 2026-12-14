import { ContentPageTemplate } from "./content-page-template";
import type { Event, Room } from "@/lib/content/types";

export function RoomTemplate({
  room,
  upcomingEvents,
}: {
  room: Room;
  upcomingEvents?: Event[];
}) {
  return (
    <ContentPageTemplate
      page={room}
      eyebrow="Room"
      upcomingEvents={upcomingEvents}
    >
      {room.highlights?.length ? (
        <ul className="tag-list">
          {room.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      ) : null}
    </ContentPageTemplate>
  );
}
