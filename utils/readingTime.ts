import type { PostBody } from "@/types/db.types";

/** Estimate reading time in minutes (minimum 1 minute, 200 words/min). */
export function estimateReadingMinutes(body: PostBody): number {
  const raw = body.kind === "html" ? body.html : body.source;
  const plain = raw
    .replace(/<[^>]*>/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_`>\[\]()]/g, " ")
    .trim();

  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
