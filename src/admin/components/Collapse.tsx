"use client";

import { Column, Grid, Row } from "@once-ui-system/core";
import type { ReactNode } from "react";

interface CollapseProps {
  open: boolean;
  children: ReactNode;
}

export function Collapse({ open, children }: CollapseProps) {
  return (
    <Grid
      fillWidth
      transition="macro-medium"
      style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      aria-hidden={!open}
    >
      <Row
        fillWidth
        minHeight={0}
        overflow="hidden"
        transition="macro-medium"
        style={{ visibility: open ? "visible" : "hidden" }}
      >
        <Column fillWidth>{children}</Column>
      </Row>
    </Grid>
  );
}
