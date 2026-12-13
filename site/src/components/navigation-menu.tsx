"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Toolbar } from "@base-ui/react/toolbar";
import { ListIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import type { NavigationItem } from "@/lib/content/navigation";

export function NavigationMenu({
  items,
  inToolbar,
  onOpenChange,
}: {
  items: NavigationItem[];
  inToolbar?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const actions = useRef<Dialog.Root.Actions | null>(null);

  if (!items.length) return null;

  return (
    <Dialog.Root actionsRef={actions} onOpenChange={onOpenChange}>
      <Dialog.Trigger
        render={inToolbar ? <Toolbar.Button /> : undefined}
        className="navigation-menu__trigger"
        aria-label="Open navigation menu"
      >
        <ListIcon aria-hidden="true" />
        <span>Menu</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop" />
        <Dialog.Popup className="dialog-popup navigation-menu" data-lenis-prevent>
          <div className="navigation-menu__head">
            <Dialog.Title className="navigation-menu__title">Menu</Dialog.Title>
            <Dialog.Close className="navigation-menu__close" aria-label="Close navigation menu">
              <XIcon aria-hidden="true" />
            </Dialog.Close>
          </div>
          <nav aria-label="Main navigation">
            <ul className="navigation-menu__links">
              {items.map(({ _key, label, href }) => (
                <li key={_key}>
                  {href.startsWith("/") ? (
                    <Link
                      href={href}
                      aria-current={href === pathname ? "page" : undefined}
                      onNavigate={() => actions.current?.close()}
                    >
                      {label}
                    </Link>
                  ) : (
                    <a href={href}>{label}</a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
