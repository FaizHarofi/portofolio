export type PostType = "blog" | "project";
export type PostStatus = "draft" | "published";
export type ExperienceKind = "work" | "study";
export type AdminLanguage = "id" | "en";

export interface ProfileRow {
  id: string;
  role: "admin" | "editor";
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PostRow {
  id: string;
  type: PostType;
  slug: string;
  title: string;
  subtitle: string | null;
  summary: string | null;
  tag: string | null;
  cover_image: string | null;
  status: PostStatus;
  content: Record<string, unknown> | null;
  content_html: string | null;
  images: MediaRef[];
  team: TeamMember[];
  link: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MediaRef {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
}

export interface TeamMember {
  name: string;
  role?: string;
  avatar?: string;
  linkedIn?: string;
}

export interface ExperienceRow {
  id: string;
  kind: ExperienceKind;
  company: string;
  timeframe: string | null;
  role: string | null;
  description_html: string | null;
  achievements: string[];
  images: MediaRef[];
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface SkillRow {
  id: string;
  title: string;
  description: string | null;
  tags: { name: string; icon?: string }[];
  images: MediaRef[];
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface GalleryImageRow {
  id: string;
  url: string;
  alt: string | null;
  orientation: "horizontal" | "vertical";
  order_index: number;
  created_at: string;
  updated_at: string;
}

export type SiteSettingsKey =
  | "site_language"
  | "person"
  | "social"
  | "home"
  | "blog"
  | "work"
  | "gallery"
  | "about"
  | "about_flags"
  | "media"
  | "spotify";

export type SiteLanguage = "id" | "en";

export interface SiteSettingRow {
  key: SiteSettingsKey;
  value: Record<string, unknown> & {
    display?: boolean;
    title?: string;
    description?: string;
    label?: string;
    path?: string;
  };
  updated_at: string;
}

export type PostBody = { kind: "html"; html: string } | { kind: "mdx"; source: string };

/** Bentuk `content` ketika post ditulis sebagai MDX (bukan doc Tiptap). */
export interface MdxContent {
  kind: "mdx";
  source: string;
}

export function isMdxContent(value: unknown): value is MdxContent {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as MdxContent).kind === "mdx" &&
    typeof (value as MdxContent).source === "string"
  );
}

export interface Post {
  id: string;
  slug: string;
  type: PostType;
  title: string;
  subtitle: string | null;
  summary: string;
  tag: string | null;
  coverImage: string | null;
  publishedAt: string | null;
  updatedAt: string;
  images: MediaRef[];
  team: TeamMember[];
  link: string | null;
  body: PostBody;
}
