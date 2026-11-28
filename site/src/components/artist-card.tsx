import { ContentSeparator } from "@/components/content-separator";
import { SanityImageView } from "@/components/sanity-image";
import { BuiLink } from "@/components/ui/actions";
import { BuiHeadline, BuiText } from "@/components/ui/typography";
import type { Artist } from "@/lib/content/types";
import { cleanStegaString, createSanityDataAttribute } from "@/lib/sanity/preview";

export function ArtistCard({ artist }: { artist: Artist }) {
  return (
    <article
      className="card"
      data-sanity={createSanityDataAttribute({id: artist._id, type: artist._type, path: ["title"]})}
    >
      <SanityImageView
        image={artist.hero?.media}
        alt={artist.hero?.media?.alt || artist.title}
        width={800}
        height={560}
        sizes="(max-width: 900px) 100vw, 33vw"
        className="card-image"
      />
      <div className="card-stack">
        <div>
          <BuiText variant="eyebrow">Artist</BuiText>
          <BuiHeadline as="h3">{artist.title}</BuiHeadline>
          {artist.summary ? <BuiText>{artist.summary}</BuiText> : null}
        </div>
        <ContentSeparator />
        <BuiLink href={`/artists/${cleanStegaString(artist.slug.current)}`} className="text-link">
          View artist
        </BuiLink>
      </div>
    </article>
  );
}
