"use client";

import { useSiteCopy } from "@/components/SiteDataProvider";
import { Button, Column, Heading, Text } from "@once-ui-system/core";

export default function NotFound() {
  const c = useSiteCopy();

  return (
    <Column as="section" fill center gap="12" padding="l" style={{ minHeight: "70vh" }}>
      <Text variant="display-strong-xl">404</Text>
      <Heading variant="display-default-xs" align="center">
        {c.notFoundTitle}
      </Heading>
      <Text onBackground="neutral-weak" align="center" wrap="balance" marginBottom="m">
        {c.notFoundDescription}
      </Text>
      <Button href="/" variant="secondary" size="m" prefixIcon="arrowLeft" data-border="rounded">
        {c.backHome}
      </Button>
    </Column>
  );
}
