import { ArtistCard } from "@/components/artist-card";
import { CardGrid } from "@/components/card-grid";
import type { PageSection } from "@/lib/content/types";

export function ArtistFeedSection({ section }: { section: PageSection }) {
  const artists = section.artists?.filter((item) => item?._type === "artist");
  if (!artists?.length) {
    return null;
  }

  return (
    <CardGrid intro={section.body}>
      {artists.map((artist) => (
        <ArtistCard key={artist._id} artist={artist} />
      ))}
    </CardGrid>
  );
}
