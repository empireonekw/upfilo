import Image from "next/image";
import { findPhoto, photoSpots, type PhotoId } from "@/lib/photos";

/** Fills its (positioned) parent. The note only shows while you develop. */
export function Photo({ id, sizes }: { id: PhotoId; sizes: string }) {
  const src = findPhoto(id);
  return src ? <Image src={src} alt={photoSpots[id].alt} fill sizes={sizes} className="object-cover" /> : null;
}

export function PhotoNote({ id, className = "" }: { id: PhotoId; className?: string }) {
  if (process.env.NODE_ENV === "production" || findPhoto(id)) return null;
  const spot = photoSpots[id];
  return (
    <div className={`rounded-2xl border border-dashed border-current/50 p-4 text-[15px] ${className}`}>
      <p className="font-medium">Your photo goes here: {id}.jpg</p>
      <p>{spot.shape}</p>
      <p>{spot.idea}</p>
    </div>
  );
}

/** A framed photo. On the live site an unfilled spot leaves no empty box. */
export function PhotoFrame({ id, sizes, className = "" }: { id: PhotoId; sizes: string; className?: string }) {
  if (process.env.NODE_ENV === "production" && !findPhoto(id)) return null;
  return (
    <div className={`glow relative grid place-items-center overflow-hidden p-6 ${className}`}>
      <Photo id={id} sizes={sizes} />
      <PhotoNote id={id} />
    </div>
  );
}

/** Darkens a background photo so white text on top stays readable. */
export function PhotoShade({ id }: { id: PhotoId }) {
  return findPhoto(id) ? <div className="absolute inset-0 bg-ink/65" aria-hidden /> : null;
}
