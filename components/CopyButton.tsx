'use client';

import { CheckIcon, Link2Icon } from 'lucide-react';
import { useState } from 'react';

export function CopyButton({
  label = 'Copy link',
  copiedLabel = 'Copied',
}: {
  label?: string;
  copiedLabel?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-muted-foreground text-xs transition-colors hover:border-foreground/30 hover:text-foreground"
    >
      {copied ? (
        <CheckIcon className="size-3.5 text-emerald-500" />
      ) : (
        <Link2Icon className="size-3.5" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
