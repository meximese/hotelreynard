import {SectionHeader} from "@/components/section-header";
import {CardGrid} from "@/components/card-grid";
import {BuiLink} from "@/components/ui/actions";
import {BuiHeadline, BuiText} from "@/components/ui/typography";
import type {SectionLandingPageData} from "@/lib/content/types";
import {cleanStegaString} from "@/lib/sanity/preview";

export function MenuLinks({menus}: {menus: SectionLandingPageData["menus"]}) {
  const linkedMenus = (menus ?? []).flatMap((menu) => {
    const slug = menu?.slug?.current ? cleanStegaString(menu.slug.current) : "";
    return menu && slug.trim() ? [{menu, slug}] : [];
  });

  if (!linkedMenus.length) {
    return null;
  }

  return (
    <section className="section page-section">
      <SectionHeader title="Menus" />
      <CardGrid>
        {linkedMenus.map(({menu, slug}) => (
          <article className="card" key={menu._id}>
            <BuiHeadline as="h3">
              <BuiLink href={`/restaurant/${slug}`}>{menu.title}</BuiLink>
            </BuiHeadline>
            {menu.intro ? <BuiText>{menu.intro}</BuiText> : null}
          </article>
        ))}
      </CardGrid>
    </section>
  );
}
