import { ImageGridCard } from "@/components/image-grid-card";
import { CardGrid } from "@/components/card-grid";
import type { PageSection } from "@/lib/content/types";

export function ImageGridBlockSection({ section }: { section: PageSection }) {
  if (!section.cards?.length) return null;

  return (
    <CardGrid>
      {section.cards.map((card, index) => (
        <ImageGridCard card={card} key={card._key || index} />
      ))}
    </CardGrid>
  );
}
