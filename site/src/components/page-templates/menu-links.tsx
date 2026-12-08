import {SectionHeader} from "@/components/section-header";
import {CardGrid} from "@/components/card-grid";
import {BuiLink} from "@/components/ui/actions";
import {BuiHeadline, BuiText} from "@/components/ui/typography";
import type {Menu} from "@/lib/content/types";
import {cleanStegaString} from "@/lib/sanity/preview";

export function MenuLinks({menus}: {menus: Menu[]}) {
  return (
    <section className="section page-section">
      <SectionHeader title="Menus" />
      <CardGrid>
        {menus.map((menu) => (
          <article className="card" key={menu._id}>
            <BuiHeadline as="h3">
              <BuiLink href={`/restaurant/${cleanStegaString(menu.slug.current)}`}>{menu.title}</BuiLink>
            </BuiHeadline>
            {menu.intro ? <BuiText>{menu.intro}</BuiText> : null}
          </article>
        ))}
      </CardGrid>
    </section>
  );
}
