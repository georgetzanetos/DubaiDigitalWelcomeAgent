import Image from "next/image";
import icon from "../../public/icons/icon-light-192.png";

/** The arch app icon (the light tile, in both themes). */
export function AppIcon({ size = 32, className = "" }: { size?: number; className?: string }) {
  return <Image src={icon} alt="" width={size} height={size} loading="eager" className={`shrink-0 ${className}`} />;
}
