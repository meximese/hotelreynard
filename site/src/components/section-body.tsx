import type { ReactNode } from "react";

export function SectionBody({
  alignClassName = "",
  stack = false,
  className = "",
  children,
}: {
  alignClassName?: string;
  stack?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`section__content ${stack ? "section-stack " : ""}${alignClassName} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
