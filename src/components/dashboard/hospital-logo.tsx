import Image from "next/image";
import { Building2 } from "lucide-react";

/** Hospital's uploaded logo, or a generic building badge when none is set. */
export function HospitalLogo({
  logoUrl,
  size = 32,
  className = "",
}: {
  logoUrl?: string | null;
  size?: number;
  className?: string;
}) {
  if (logoUrl) {
    // Fixed white box regardless of the uploaded image's own aspect ratio or
    // resolution — object-contain + overflow-hidden keeps it from ever
    // cropping oddly or spilling past the box in either direction.
    return (
      <span
        className="flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1"
        style={{ width: size, height: size }}
      >
        <Image
          src={logoUrl}
          alt="Hospital logo"
          width={size}
          height={size}
          unoptimized
          className="h-full w-full object-contain"
        />
      </span>
    );
  }
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary ${className}`}
      style={{ width: size, height: size }}
    >
      <Building2 className="size-4" />
    </span>
  );
}
