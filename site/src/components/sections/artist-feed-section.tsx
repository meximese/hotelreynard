import { ArtistCard } from "@/components/artist-card";
import { CardGrid } from "@/components/card-grid";
import { BuiText } from "@/components/ui/typography";
import type { PageSection } from "@/lib/content/types";

export function ArtistFeedSection({ section }: { section: PageSection }) {
  if (!section.artists?.length) {
    return null;
  }

  return (
    <>
      {section.body ? <BuiText className="lede">{section.body}</BuiText> : null}
      <CardGrid>
        {section.artists.map((artist) => (
          <ArtistCard key={artist._id} artist={artist} />
        ))}
      </CardGrid>
    </>
  );
}
