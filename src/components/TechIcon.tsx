"use client";

import { techStackIcons } from "@/resources/icons";
import { stackIconName, techIconKey } from "@/utils/techIcons";
import { useEffect, useState } from "react";
import StackIcon from "tech-stack-icons";

interface TechIconProps {
  name: string;
  size?: number;
  label?: string;
}

function readTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

export function TechIcon({ name, size = 28, label }: TechIconProps) {
  const [variant, setVariant] = useState<"light" | "dark">("dark");

  useEffect(() => {
    setVariant(readTheme());
    const observer = new MutationObserver(() => {
      setVariant(readTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  const stackSlug = stackIconName(name);
  if (stackSlug) {
    return (
      <StackIcon
        name={stackSlug}
        variant={variant}
        style={{ width: size, height: size, flexShrink: 0 }}
        aria-label={label ?? name}
      />
    );
  }

  const fallbackKey = techIconKey(name);
  if (fallbackKey && fallbackKey in techStackIcons) {
    const Fallback = techStackIcons[fallbackKey as keyof typeof techStackIcons];
    return <Fallback size={size} aria-label={label ?? name} style={{ flexShrink: 0 }} />;
  }

  return null;
}
