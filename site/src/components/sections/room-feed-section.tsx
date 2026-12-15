import { RoomCard } from "@/components/room-card";
import { CardGrid } from "@/components/card-grid";
import type { PageSection } from "@/lib/content/types";

export function RoomFeedSection({ section }: { section: PageSection }) {
  const rooms = section.rooms?.filter((item) => item?._type === "room");
  if (!rooms?.length) {
    return null;
  }

  return (
    <CardGrid intro={section.body}>
      {rooms.map((room) => (
        <RoomCard key={room._id} room={room} />
      ))}
    </CardGrid>
  );
}
