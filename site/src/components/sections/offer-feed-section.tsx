import { OfferCard } from "@/components/offer-card";
import { CardGrid } from "@/components/card-grid";
import type { PageSection } from "@/lib/content/types";

export function OfferFeedSection({ section }: { section: PageSection }) {
  const offers = section.offers?.filter((item) => item?._type === "offer");
  if (!offers?.length) {
    return null;
  }

  return (
    <CardGrid intro={section.body}>
      {offers.map((offer) => (
        <OfferCard key={offer._id} offer={offer} />
      ))}
    </CardGrid>
  );
}
