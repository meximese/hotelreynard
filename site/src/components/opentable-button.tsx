"use client";

import { BuiLink } from "@/components/ui/actions";
import { useOpenTable } from "@/components/opentable-provider";

export function OpenTableButton({
  label = "Reserve a table",
  onRequestOpen,
}: {
  label?: string;
  onRequestOpen?: (open: () => void) => void;
}) {
  const { open } = useOpenTable();

  return (
    <BuiLink
      href="#"
      onClick={(event) => {
        event.preventDefault();
        if (onRequestOpen) onRequestOpen(open);
        else open();
      }}
      variant="inline"
    >
      {label}
    </BuiLink>
  );
}
