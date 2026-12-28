"use client";

import {
  Collapsible,
  CollapsibleContent,
} from "@repo/design-system/components/ui/collapsible";
import type { ReactNode } from "react";

interface CollapseProps {
  open: boolean;
  children: ReactNode;
}

export function Collapse({ open, children }: CollapseProps) {
  return (
    <Collapsible open={open} className="w-full">
      <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
        <div className="flex w-full flex-col">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
