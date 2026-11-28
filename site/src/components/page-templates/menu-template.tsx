import {MenuRenderer} from "@/components/menu-renderer";
import {PageShell} from "@/components/page-shell";
import type {Menu} from "@/lib/content/types";

export function MenuTemplate({menu}: {menu: Menu}) {
  return (
    <PageShell
      eyebrow="Menu"
      title={menu.title}
      documentId={menu._id}
      documentType={menu._type || "menu"}
    >
      <MenuRenderer menu={menu} />
    </PageShell>
  );
}
