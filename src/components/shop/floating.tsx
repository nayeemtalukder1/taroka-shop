import { cutout, sized } from "@/lib/demo-photos";
import { DeviceArt } from "../device-art";

/** A product standing free on a coloured ground. Photos without a cut-out sit in a white frame instead. */
export function Floating({ image, art, color, alt = "", eager, className = "" }: { image: string | null; art: string; color: string; alt?: string; eager?: boolean; className?: string }) {
  const cut = cutout(image);
  if (!image) return <DeviceArt art={art} color={color} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={cut ?? sized(image, 900)} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} draggable={false} className={`${cut ? "object-contain" : "rounded-3xl bg-white object-cover"} ${className}`} />;
}
