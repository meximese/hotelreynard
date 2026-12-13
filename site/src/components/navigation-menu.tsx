"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Toolbar } from "@base-ui/react/toolbar";
import { ListIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { BookNowButton } from "@/components/book-now-button";
import { OpenTableButton } from "@/components/opentable-button";
import type { NavigationMenuData } from "@/lib/content/navigation";

export function NavigationMenu({
  menu: { items, address, restaurantHours },
  inToolbar,
  onOpenChange,
}: {
  menu: NavigationMenuData;
  inToolbar?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const actions = useRef<Dialog.Root.Actions | null>(null);
  const pendingBooking = useRef<(() => void) | null>(null);

  function bookAfterClosing(open: () => void) {
    if (pendingBooking.current) return;
    pendingBooking.current = open;
    actions.current?.close();
  }

  function handleOpenChangeComplete(open: boolean) {
    if (open || !pendingBooking.current) return;
    const openBooking = pendingBooking.current;
    pendingBooking.current = null;
    // Give the drawer time to release its focus trap before the booking widget opens.
    requestAnimationFrame(openBooking);
  }

  return (
    <Dialog.Root
      actionsRef={actions}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={handleOpenChangeComplete}
    >
      <Dialog.Trigger
        render={inToolbar ? <Toolbar.Button /> : undefined}
        className="navigation-menu__trigger"
        aria-label="Open navigation menu"
      >
        <ListIcon aria-hidden="true" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop" />
        <Dialog.Popup
          className="dialog-popup navigation-menu"
          data-lenis-prevent
        >
          <div className="navigation-menu__head">
            <Dialog.Title className="navigation-menu__title">Menu</Dialog.Title>
            <Dialog.Close
              className="navigation-menu__close"
              aria-label="Close navigation menu"
            >
              <XIcon aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="navigation-menu__body">
            <div className="navigation-menu__primary">
              {items.length ? (
                <nav aria-label="Main navigation">
                  <ul className="navigation-menu__links">
                    {items.map(({ _key, label, href }) => (
                      <li key={_key}>
                        {href.startsWith("/") ? (
                          <Link
                            className="type-intro"
                            href={href}
                            aria-current={href === pathname ? "page" : undefined}
                            onNavigate={() => actions.current?.close()}
                          >
                            {label}
                          </Link>
                        ) : (
                          <a className="type-intro" href={href}>{label}</a>
                        )}
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}
              <div className="navigation-menu__booking">
                <BookNowButton label="Book a Room" onRequestOpen={bookAfterClosing} />
                <OpenTableButton label="Book a Table" onRequestOpen={bookAfterClosing} />
              </div>
            </div>
            <div className="navigation-menu__details">
              <div>
                <h3>Hotel Reynard</h3>
                <address>
                  {address.map((line, index) => (
                    <span key={index}>{line}</span>
                  ))}
                </address>
              </div>

              <div>
                <h3>Restaurant hours</h3>
                {restaurantHours.entries.length ? (
                  <dl className="navigation-menu__hours">
                    {restaurantHours.entries.map(
                      ({ key, label, days, hours, note }) => (
                        <div key={key}>
                          <dt>
                            {label}
                            {days ? <span>{days}</span> : null}
                          </dt>
                          <dd>{hours}</dd>
                          {note ? (
                            <dd className="navigation-menu__entry-note">
                              {note}
                            </dd>
                          ) : null}
                        </div>
                      ),
                    )}
                  </dl>
                ) : null}
                {restaurantHours.note ? (
                  <p className="navigation-menu__hours-note">
                    {restaurantHours.note}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
