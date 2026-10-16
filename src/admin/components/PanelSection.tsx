"use client";

import { Column, Heading, Line, Row } from "@once-ui-system/core";

interface PanelSectionProps {
  title?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}

export function PanelSection({ title, action, children }: PanelSectionProps) {
  const hasHeader = Boolean(title) || Boolean(action);

  return (
    <Column fillWidth gap="16">
      <Line background="neutral-alpha-weak" />
      {hasHeader && (
        <Row fillWidth horizontal="between" vertical="center" gap="8" wrap>
          {title ? <Heading variant="heading-strong-s">{title}</Heading> : null}
          {action}
        </Row>
      )}
      {children}
    </Column>
  );
}
