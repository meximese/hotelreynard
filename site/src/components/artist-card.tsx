import { ContentCard } from "@/components/content-card";
import { BuiLink } from "@/components/ui/actions";
import type { Artist } from "@/lib/content/types";
import { cleanStegaString, createSanityDataAttribute } from "@/lib/sanity/preview";

export function ArtistCard({ artist }: { artist: Artist }) {
  return (
    <ContentCard
      image={artist.hero?.media}
      eyebrow="Artist"
      title={artist.title}
      description={artist.summary}
      sanityData={createSanityDataAttribute({
        id: artist._id,
        type: artist._type,
        path: ["title"],
      })}
    >
      <BuiLink href={`/artists/${cleanStegaString(artist.slug.current)}`} className="text-link">
        View artist
      </BuiLink>
    </ContentCard>
  );
}
