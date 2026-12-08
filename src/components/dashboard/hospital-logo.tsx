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
    return (
      <Image
        src={logoUrl}
        alt="Hospital logo"
        width={size}
        height={size}
        unoptimized
        className={`shrink-0 rounded-lg object-cover ${className}`}
      />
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
