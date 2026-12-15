import { ContentCard } from "@/components/content-card";
import { BuiLink } from "@/components/ui/actions";
import type { Offer } from "@/lib/content/types";
import {
  cleanStegaString,
  createSanityDataAttribute,
} from "@/lib/sanity/preview";

export function OfferCard({ offer }: { offer: Offer }) {
  return (
    <ContentCard
      image={offer.heroImage}
      eyebrow="Offer"
      title={offer.title}
      description={offer.summary}
      sanityData={createSanityDataAttribute({
        id: offer._id,
        type: offer._type,
        path: ["title"],
      })}
    >
      <BuiLink
        href={`/offers/${cleanStegaString(offer.slug.current)}`}
        className="text-link"
      >
        View offer
      </BuiLink>
    </ContentCard>
  );
}
