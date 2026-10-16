import { Column, Text } from "@once-ui-system/core";

interface EmptyStateProps extends React.ComponentProps<typeof Column> {
  title: string;
  description?: string;
}

export function EmptyState({ title, description, ...rest }: EmptyStateProps) {
  return (
    <Column
      fillWidth
      horizontal="center"
      align="center"
      gap="12"
      paddingY="64"
      paddingX="24"
      {...rest}
    >
      <Text variant="display-strong-s" align="center" wrap="balance">
        {title}
      </Text>
      {description && (
        <Text variant="body-default-l" onBackground="neutral-weak" align="center" wrap="balance">
          {description}
        </Text>
      )}
    </Column>
  );
}
