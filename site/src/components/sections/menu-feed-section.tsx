import { CardGrid } from "@/components/card-grid";
import { MenuCard } from "@/components/menu-card";
import type { LinkedMenu, Menu, PageSection } from "@/lib/content/types";
import { cleanStegaString } from "@/lib/sanity/preview";

export function isLinkedMenu(menu: Menu | null): menu is LinkedMenu {
  return menu?._type === "menu" && Boolean(cleanStegaString(menu.slug?.current || "").trim());
}

export function MenuFeedSection({ section }: { section: PageSection }) {
  const menus = section.menus?.filter(isLinkedMenu);
  if (!menus?.length) return null;

  return (
    <CardGrid intro={section.body}>
      {menus.map((menu) => (
        <MenuCard key={menu._id} menu={menu} />
      ))}
    </CardGrid>
  );
}
