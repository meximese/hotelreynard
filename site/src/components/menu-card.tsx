import { ContentCard } from "@/components/content-card";
import { BuiLink } from "@/components/ui/actions";
import type { LinkedMenu } from "@/lib/content/types";
import { cleanStegaString, createSanityDataAttribute } from "@/lib/sanity/preview";

export function MenuCard({ menu }: { menu: LinkedMenu }) {
  return (
    <ContentCard
      image={menu.heroImage}
      eyebrow="Menu"
      title={menu.title}
      description={menu.summary}
      sanityData={createSanityDataAttribute({
        id: menu._id,
        type: menu._type,
        path: ["title"],
      })}
    >
      <BuiLink href={`/restaurant/${cleanStegaString(menu.slug.current)}`} className="text-link">
        View menu
      </BuiLink>
    </ContentCard>
  );
}
