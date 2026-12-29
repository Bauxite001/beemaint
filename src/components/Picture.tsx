import Image from "next/image";
import { focus, photoUrl } from "@/lib/photo";
import type { Photo } from "@/lib/types";

/** A photograph that fills its (positioned) parent, cropped around its focal point. */
export function Picture({
  photo,
  sizes,
  priority = false,
  className = "",
  alt,
}: {
  photo: Photo | null | undefined;
  sizes: string;
  priority?: boolean;
  className?: string;
  alt?: string;
}) {
  if (!photo) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-eucalyptus text-spruce">
        <span className="px-4 text-center">Photograph to be supplied</span>
      </div>
    );
  }
  return (
    <Image
      src={photoUrl(photo.path)}
      alt={alt ?? photo.alt}
      fill
      sizes={sizes}
      quality={80}
      {...(priority ? { preload: true, loading: "eager" as const, fetchPriority: "high" as const } : {})}
      className={`object-cover ${className}`}
      style={{ objectPosition: focus(photo) }}
    />
  );
}
