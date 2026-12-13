'use client';

import { techStackIcons } from '@/resources/icons';
import { stackIconName, techIconKey } from '@/utils/techIcons';
import { TooltipWrapper } from '@repo/design-system/components/ui/tooltip';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import StackIcon from 'tech-stack-icons';

interface TechIconProps {
  name: string;
  size?: number;
  label?: string;
  withTooltip?: boolean;
}

export function TechIcon({
  name,
  size = 24,
  label,
  withTooltip = true,
}: TechIconProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const variant: 'light' | 'dark' =
    mounted && resolvedTheme === 'dark' ? 'dark' : 'light';
  const displayLabel = label ?? name;

  const stackSlug = stackIconName(name);
  let iconNode: React.ReactNode = null;

  if (stackSlug) {
    iconNode = (
      <StackIcon
        name={stackSlug}
        variant={variant}
        style={{ width: size, height: size, flexShrink: 0 }}
        aria-label={displayLabel}
      />
    );
  } else {
    const fallbackKey = techIconKey(name);
    if (fallbackKey && fallbackKey in techStackIcons) {
      const Fallback =
        techStackIcons[fallbackKey as keyof typeof techStackIcons];
      iconNode = (
        <Fallback
          size={size}
          aria-label={displayLabel}
          style={{ flexShrink: 0 }}
        />
      );
    }
  }

  if (!iconNode) return null;

  const wrapped = (
    <span
      className="inline-flex shrink-0 items-center justify-center transition-transform duration-200 hover:scale-110"
      title={withTooltip ? undefined : displayLabel}
      aria-label={displayLabel}
    >
      {iconNode}
    </span>
  );

  if (!withTooltip) return wrapped;

  return <TooltipWrapper content={displayLabel}>{wrapped}</TooltipWrapper>;
}
