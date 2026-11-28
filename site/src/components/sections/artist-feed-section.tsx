import { ArtistCard } from "@/components/artist-card";
import { BuiText } from "@/components/ui/typography";
import type { PageSection } from "@/lib/content/types";

export function ArtistFeedSection({ section }: { section: PageSection }) {
  if (!section.artists?.length) {
    return null;
  }

  return (
    <>
      {section.body ? <BuiText className="lede">{section.body}</BuiText> : null}
      <div className="card-grid">
        {section.artists.map((artist) => (
          <ArtistCard key={artist._id} artist={artist} />
        ))}
      </div>
    </>
  );
}
