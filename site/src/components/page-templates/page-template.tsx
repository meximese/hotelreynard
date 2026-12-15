import {notFound} from "next/navigation";
import {ContentPageTemplate} from "./content-page-template";
import {EventTemplate} from "./event-template";
import {RoomTemplate} from "./room-template";
import type {Event, SectionChild} from "@/lib/content/types";

export function PageTemplate({document, upcomingEvents}: {document: SectionChild; upcomingEvents?: Event[]}) {
  switch (document._type) {
    case "room":
      return <RoomTemplate room={document} upcomingEvents={upcomingEvents} />;
    case "menu":
      return <ContentPageTemplate page={document} eyebrow="Menu" upcomingEvents={upcomingEvents} />;
    case "event":
      return <EventTemplate event={document} upcomingEvents={upcomingEvents} />;
    case "artist":
      return <ContentPageTemplate page={document} eyebrow="Artist" upcomingEvents={upcomingEvents} />;
    case "offer":
      return <ContentPageTemplate page={document} eyebrow="Offer" upcomingEvents={upcomingEvents} />;
    case "page":
      return <ContentPageTemplate page={document} eyebrow="Page" upcomingEvents={upcomingEvents} />;
    default:
      notFound();
  }
}
