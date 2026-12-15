import type { ReactNode } from "react";
import { BuiText } from "@/components/ui/typography";

export function CardGrid({
  intro,
  children,
}: {
  intro?: string;
  children: ReactNode;
}) {
  return (
    <>
      {intro ? <BuiText className="lede">{intro}</BuiText> : null}
      <div className="card-grid">{children}</div>
    </>
  );
}
