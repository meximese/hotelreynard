import type {
  RowLayout,
  SectionSpacing,
  SectionSpacingToken,
  SectionWidth,
} from "../../../../shared/content-layout";
import type { PortableTextBlock } from "@portabletext/types";
import type { Image, Slug } from "@sanity/types";
import type { PageParent } from "../../../../shared/content-routes";
import type { SectionArtworkLayer } from "../../../../shared/section-artwork";

export interface SanityImage extends Image {
  alt?: string;
  caption?: string;
  credit?: string;
}

export interface SanityMedia extends SanityImage {
  videoUrl?: string | null;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
}

export interface GalleryItem extends SanityMedia {
  _key?: string;
  size?: "big" | "small";
  fullWidth?: boolean;
  layout?: "center" | "wide" | "half";
}

export interface SanityDocumentIdentity {
  _id: string;
  _type: string;
}

export interface InternalLinkReference extends SanityDocumentIdentity {
  title?: string;
  slug?: Slug;
  section?: PageParent;
}

export interface SanityLink {
  label?: string;
  linkType: "internal" | "relative" | "external" | "special";
  reference?: InternalLinkReference;
  href?: string;
  specialAction?: "bookingWidget" | "openTableWidget" | "openTableButton";
  openInNewTab?: boolean;
}

export interface SeoSettings {
  noIndex?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  openGraphImage?: SanityImage;
}

export interface MenuPrice {
  amount: number;
  label?: string;
}

export interface MenuItem {
  _key?: string;
  name: string;
  description?: string;
  multiplePrices?: boolean;
  price?: MenuPrice;
  prices?: MenuPrice[];
}

export interface MenuSection {
  _key?: string;
  title: string;
  description?: string;
  items?: MenuItem[] | null;
}

export interface Menu {
  _id: string;
  _type: "menu";
  title: string;
  slug?: Slug | null;
  intro?: string;
  sections?: MenuSection[] | null;
  seo?: SeoSettings;
}

export interface BookingButton {
  label?: string;
}

export interface NewsletterSignup {
  _type?: "newsletterSignup";
  showLabel?: boolean;
  thankYouMessage?: string;
  successRedirect?: SanityLink;
}

export interface Room extends ContentPage {
  _type: "room";
  slug: Slug;
  highlights?: string[];
  isPublicPageEnabled?: boolean;
}

export interface Event extends ContentPage {
  _type: "event";
  slug: Slug;
  eventType?: string;
  venueType?: string;
  startDateTime?: string;
  endDateTime?: string;
  status?: string;
}

export interface HoursEntry {
  label: string;
  hours: string;
}

export interface FaqItem {
  _key?: string;
  question?: string;
  answer?: PortableTextBlock[];
}

export interface ImageGridCard {
  _key?: string;
  title?: string;
  body?: string;
  media?: SanityImage;
  callsToAction?: SanityLink[];
}

export interface LayoutColumn {
  _key: string;
  verticalAlign?: "top" | "center" | "bottom";
  content?: PageSection[];
}

export interface PageSection {
  artwork?: SectionArtworkLayer[];
  clipArtwork?: boolean;
  hidden?: boolean;
  anchor?: string;
  contentWidth?: SectionWidth | "default";
  spacing?: SectionSpacing;
  columns?: LayoutColumn[];
  gap?: SectionSpacingToken;
  reverseOnMobile?: boolean;
  _sourceId?: string;
  _sourceKey?: string;
  _key?: string;
  _type: string;
  title?: string;
  eyebrow?: string;
  body?: string;
  quote?: string;
  attribution?: string;
  layout?: RowLayout | "imageLeft" | "imageRight" | "imageTop" | "imageBottom";
  displayMode?: "grid" | "vertical" | "custom" | "stickyScroll" | "repeater";
  blockAlign?: "left" | "center" | "right";
  verticalAlign?: "top" | "center" | "bottom";
  imageWidth?: "small" | "big" | "wide" | "full";
  textAlign?: "left" | "center" | "right";
  showGalleryHeader?: boolean;
  showGalleryProgress?: boolean;
  media?: SanityMedia;
  images?: GalleryItem[];
  cards?: ImageGridCard[];
  items?: string[];
  questions?: FaqItem[];
  rooms?: Room[];
  offers?: Offer[];
  artists?: Artist[];
  content?: PortableTextBlock[];
  entries?: HoursEntry[];
  limit?: number;
  callsToAction?: SanityLink[];
  bookingButton?: BookingButton;
  buttonLabel?: string;
  openTableDisplay?: "widget" | "button";
  showLabel?: boolean;
  thankYouMessage?: string;
  successRedirect?: SanityLink;
}

export interface PageHero {
  enableContent?: boolean;
  media?: SanityMedia;
  mobileMedia?: SanityImage;
  title?: string;
  body?: string;
  callsToAction?: SanityLink[];
}

export interface ContentPage {
  _id: string;
  _type: string;
  hero?: PageHero;
  heroImage?: SanityImage;
  summary?: string;
  title: string;
  pageIntro?: PortableTextBlock[];
  sections?: PageSection[];
  seo?: SeoSettings;
}

export interface GenericPage extends ContentPage {
  _type: "page";
  slug: Slug;
  section?: PageParent;
}

export interface HomePageData extends SanityDocumentIdentity {
  hero?: PageHero;
  title: string;
  pageIntro?: PortableTextBlock[];
  sections?: PageSection[];
  seo?: SeoSettings;
}

export interface Artist extends ContentPage {
  _type: "artist";
  slug: Slug;
}

export interface Offer extends ContentPage {
  _type: "offer";
  slug: Slug;
}

export interface SectionLandingPageData extends ContentPage {
  menus?: (Menu | null)[] | null;
}

export type SectionChild = Room | Menu | Event | Artist | Offer | GenericPage;
