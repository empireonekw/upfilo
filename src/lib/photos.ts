import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

/**
 * Photo places on the site. Save a file in public/photos with the name shown
 * here (.jpg, .jpeg, .png, .webp or .avif) and it appears by itself.
 * Update `alt` to describe your real photo.
 */
export const photoSpots = {
  "home-agent": { shape: "Portrait, 1200 × 1400 px or larger", idea: "A person reading a letter or phone, darker tones", alt: "" },
  "home-owner": { shape: "Landscape, 1200 × 900 px or larger", idea: "A business owner at work, looking relaxed", alt: "A business owner at work" },
  "about-team": { shape: "Wide, 2400 × 1100 px or larger", idea: "You or your team at work", alt: "Our team at work" },
} as const;

export type PhotoId = keyof typeof photoSpots;

export function findPhoto(id: PhotoId): string | null {
  const dir = path.join(process.cwd(), "public", "photos");
  if (!existsSync(dir)) return null;
  const file = readdirSync(dir).find((f) => /\.(jpe?g|png|webp|avif)$/i.test(f) && path.parse(f).name.toLowerCase() === id);
  return file ? `/photos/${file}` : null;
}
