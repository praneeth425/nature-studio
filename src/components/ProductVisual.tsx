import PlantArt from "./PlantArt";
import type { ArtVariant } from "@/lib/types";

/** Shows the uploaded photo when there is one, otherwise the illustration. */
export default function ProductVisual({
  name,
  art,
  potColor,
  accent,
  imageUrl,
  className,
  bg,
}: {
  name: string;
  art: ArtVariant;
  potColor: string;
  accent: string | null;
  imageUrl: string | null;
  className?: string;
  bg?: string;
}) {
  if (imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl} alt={name} className={className} style={{ objectFit: "cover" }} />;
  }
  return <PlantArt variant={art} pot={potColor} accent={accent} title={name} className={className} bg={bg} />;
}
