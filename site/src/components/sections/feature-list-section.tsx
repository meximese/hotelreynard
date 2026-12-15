import { BuiText } from "@/components/ui/typography";

export function FeatureListSection({
  section,
}: {
  section: { items?: string[] };
}) {
  if (!section.items?.length) {
    return null;
  }

  return (
    <ul className="tag-list">
      {section.items.map((item) => (
        <li key={item}>
          <BuiText as="span">{item}</BuiText>
        </li>
      ))}
    </ul>
  );
}
