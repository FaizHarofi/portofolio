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

/**
 * Verified mapping from normalized tech slugs to `tech-stack-icons` icon names.
 * Ensures official multi-color SVGs without logging missing-icon warnings.
 */
const STACK_ICON_MAP: Record<string, string> = {
  android: "android",
  angular: "angular",
  astro: "astro",
  aws: "aws",
  bootstrap: "bootstrap5",
  bun: "bunjs",
  c: "c",
  cloudflare: "cloudflare",
  cplusplus: "c++",
  cpp: "c++",
  csharp: "csharp",
  css: "css3",
  css3: "css3",
  dart: "dart",
  django: "django",
  docker: "docker",
  electron: "electron",
  express: "expressjs",
  expressjs: "expressjs",
  figma: "figma",
  firebase: "firebase",
  flutter: "flutter",
  git: "git",
  github: "github",
  go: "go",
  golang: "go",
  graphql: "graphql",
  html: "html5",
  html5: "html5",
  java: "java",
  javascript: "js",
  jest: "jest",
  jquery: "jquery",
  js: "js",
  kotlin: "kotlin",
  kubernetes: "kubernetes",
  laravel: "laravel",
  linux: "linux",
  mongo: "mongodb",
  mongodb: "mongodb",
  mysql: "mysql",
  nestjs: "nestjs",
  netlify: "netlify",
  next: "nextjs2",
  nextdotjs: "nextjs2",
  nextjs: "nextjs2",
  node: "nodejs",
  nodedotjs: "nodejs",
  nodejs: "nodejs",
  nuxt: "nuxtjs",
  nuxtjs: "nuxtjs",
  openai: "openai",
  php: "php",
  pnpm: "pnpm",
  postgres: "postgresql",
  postgresql: "postgresql",
  prisma: "prisma",
  python: "python",
  react: "react",
  reactjs: "react",
  redis: "redis",
  redux: "redux",
  rust: "rust",
  sass: "sass",
  scss: "sass",
  shadcn: "shadcnui",
  shadcnui: "shadcnui",
  shopify: "shopify",
  storybook: "storybook",
  stripe: "stripe",
  supabase: "supabase",
  svelte: "sveltejs",
  sveltejs: "sveltejs",
  swift: "swift",
  tailwind: "tailwindcss",
  tailwindcss: "tailwindcss",
  threejs: "threejs",
  ts: "typescript",
  typescript: "typescript",
  vercel: "vercel",
  vite: "vitejs",
  vitejs: "vitejs",
  vscode: "vscode",
  vue: "vuejs",
  vuejs: "vuejs",
  webpack: "webpack",
  wordpress: "wordpress",
  zod: "zod",
};

export const TECH_ICON_SUGGESTIONS: string[] = Array.from(
  new Set([...Object.keys(STACK_ICON_MAP), ...Object.keys(ALIASES)]),
).sort();

/** "Next.js, HTML" -> ["Next.js", "HTML"] */
export function parseTechList(tag: string | null | undefined): string[] {
  return (tag ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Normalize a free-text tech name into a lookup key. */
function normalizeTechSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Resolve a tech name/slug to its `tech-stack-icons` multi-color icon name. */
export function stackIconName(name: string | null | undefined): string | null {
  if (!name) return null;
  const slug = normalizeTechSlug(name);
  if (!slug) return null;
  return STACK_ICON_MAP[slug] ?? null;
}

/** Best-effort match of a free-text tech name to an iconLibrary key. */
export function techIconKey(name: string): string | null {
  const slug = normalizeTechSlug(name);
  if (!slug) return null;
  const key = ALIASES[slug] ?? slug;
  return key in iconLibrary ? key : null;
}
