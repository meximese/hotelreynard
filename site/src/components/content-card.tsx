import type { ReactNode } from "react";
import { ContentSeparator } from "@/components/content-separator";
import { SanityImageView } from "@/components/sanity-image";
import { BuiHeadline, BuiText } from "@/components/ui/typography";
import type { SanityImage } from "@/lib/content/types";

export function ContentCard({
  image,
  eyebrow,
  title,
  description,
  sanityData,
  children,
}: {
  image?: SanityImage;
  eyebrow?: string;
  title?: string;
  description?: string;
  sanityData?: string;
  children?: ReactNode;
}) {
  return (
    <article className="card" data-sanity={sanityData}>
      <SanityImageView
        image={image}
        alt={image?.alt ?? title}
        width={800}
        height={560}
        sizes="(max-width: 900px) 100vw, 33vw"
        className="card-image"
      />
      <div className="card-stack">
        <div>
          {eyebrow ? (
            <BuiText variant="eyebrow" className="eyebrow">
              {eyebrow}
            </BuiText>
          ) : null}
          {title ? <BuiHeadline as="h3">{title}</BuiHeadline> : null}
          {description ? <BuiText>{description}</BuiText> : null}
        </div>
        {children ? (
          <>
            <ContentSeparator />
            {children}
          </>
        ) : null}
      </div>
    </article>
  );
}
