"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/admin/ui";
import type React from "react";

interface PanelSectionProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}

export function PanelSection({ title, description, action, children }: PanelSectionProps) {
  const hasHeader = Boolean(title) || Boolean(description) || Boolean(action);

  return (
    <Card>
      {hasHeader && (
        <CardHeader row>
          <div className="sa-stack-xs" style={{ minWidth: 0 }}>
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {action}
        </CardHeader>
      )}
      {children && (
        <CardContent>
          <div className="sa-stack">{children}</div>
        </CardContent>
      )}
    </Card>
  );
}
