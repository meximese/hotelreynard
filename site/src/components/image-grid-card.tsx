import { CtaActions } from "@/components/cta-actions";
import { ContentCard } from "@/components/content-card";
import type { ImageGridCard as ImageGridCardContent } from "@/lib/content/types";

export function ImageGridCard({ card }: { card: ImageGridCardContent }) {
  return (
    <ContentCard image={card.media} title={card.title} description={card.body}>
      {card.callsToAction?.length ? (
        <CtaActions actions={card.callsToAction} variant="inline" />
      ) : null}
    </ContentCard>
  );
}
