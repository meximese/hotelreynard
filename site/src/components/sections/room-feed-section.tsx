import { RoomCard } from "@/components/room-card";
import { CardGrid } from "@/components/card-grid";
import { BuiText } from "@/components/ui/typography";
import type { PageSection } from "@/lib/content/types";

export function RoomFeedSection({ section }: { section: PageSection }) {
  if (!section.rooms?.length) {
    return null;
  }

  return (
    <>
      {section.body ? <BuiText className="lede">{section.body}</BuiText> : null}
      <CardGrid>
        {section.rooms.map((room) => (
          <RoomCard key={room._id} room={room} />
        ))}
      </CardGrid>
    </>
  );
}
