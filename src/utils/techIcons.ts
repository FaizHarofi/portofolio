import { iconLibrary } from "@/resources/icons";

/** Common ways people type a tech name that differ from the icon slug. */
const ALIASES: Record<string, string> = {
  css: "css3",
  css5: "css3",
  golang: "go",
  html5: "html",
  js: "javascript",
  mongo: "mongodb",
  nextdotjs: "nextjs",
  node: "nodejs",
  nodedotjs: "nodejs",
  postgres: "postgresql",
  reactjs: "react",
  scss: "sass",
  tailwind: "tailwindcss",
  ts: "typescript",
  vuejs: "vue",
};

/** "Next.js, HTML" -> ["Next.js", "HTML"] */
export function parseTechList(tag: string | null | undefined): string[] {
  return (tag ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Best-effort match of a free-text tech name to an iconLibrary key. */
export function techIconKey(name: string): string | null {
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!slug) return null;
  const key = ALIASES[slug] ?? slug;
  return key in iconLibrary ? key : null;
}
