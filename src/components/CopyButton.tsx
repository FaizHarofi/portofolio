"use client";

import { useSiteCopy } from "@/components/SiteDataProvider";
import { Button } from "@once-ui-system/core";
import { useState } from "react";

interface CopyButtonProps {
  value?: string;
  mode: "email" | "url";
  size?: "s" | "m" | "l";
  variant?: "primary" | "secondary" | "tertiary";
}

export function CopyButton({
  value,
  mode,
  size = "s",
  variant = "tertiary",
}: CopyButtonProps) {
  const c = useSiteCopy();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const target = mode === "url" ? window.location.href : (value ?? "");
    if (!target) return;

    try {
      await navigator.clipboard.writeText(target);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const label =
    mode === "email"
      ? copied
        ? c.emailCopied
        : c.copyEmail
      : copied
        ? c.linkCopied
        : c.copyLink;

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      data-border="rounded"
      prefixIcon={copied ? "check" : mode === "email" ? "email" : "openLink"}
      onClick={handleCopy}
    >
      {label}
    </Button>
  );
}
